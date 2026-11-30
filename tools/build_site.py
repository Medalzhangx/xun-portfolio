#!/usr/bin/env python3
"""Reconstruct and verify the static site using only Python's standard library."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import sys

BUFFER_SIZE = 1024 * 1024


def safe_relative(value: str) -> PurePosixPath:
    if (not isinstance(value, str) or not value or '\\' in value or ':' in value
            or any(ord(c) < 32 or ord(c) == 127 for c in value)):
        raise ValueError(f'不安全的相对路径：{value!r}')
    path = PurePosixPath(value)
    if not path.parts or path.is_absolute() or any(part in {'.', '..'} for part in path.parts) or path.as_posix() != value:
        raise ValueError(f'不安全的相对路径：{value!r}')
    return path


def hashes(path: Path) -> tuple[int, str, str]:
    size = path.stat().st_size
    sha256 = hashlib.sha256()
    git = hashlib.sha1(f'blob {size}\0'.encode())
    with path.open('rb') as stream:
        while chunk := stream.read(BUFFER_SIZE):
            sha256.update(chunk)
            git.update(chunk)
    return size, sha256.hexdigest(), git.hexdigest()


def checked_file(root: Path, relative: str) -> Path:
    path = root
    for part in safe_relative(relative).parts:
        path = path / part
        if path.is_symlink():
            raise ValueError(f'拒绝符号链接：{relative}')
    if not path.is_file():
        raise ValueError(f'源文件不存在：{relative}')
    return path


def validate_record(record: dict) -> None:
    if not isinstance(record, dict):
        raise ValueError('文件记录必须是对象')
    if type(record.get('size')) is not int or record['size'] < 0:
        raise ValueError('文件大小必须是非负整数')
    for field, length in [('sha256', 64), ('git_blob_sha', 40)]:
        if not isinstance(record.get(field), str) or not re.fullmatch(f'[0-9a-f]{{{length}}}', record[field]):
            raise ValueError(f'{field} 格式无效')


def verify_record(path: Path, record: dict) -> None:
    if hashes(path) != (record['size'], record['sha256'], record['git_blob_sha']):
        raise ValueError(f'文件大小或摘要不匹配：{path}')


def verify_original_checksums(site: Path, inventory: set[str] | None = None) -> int:
    checksum_file = checked_file(site, 'SHA256SUMS')
    seen = set()
    for line in checksum_file.read_text(encoding='utf-8').splitlines():
        match = re.fullmatch(r'([0-9a-f]{64})  (.+)', line)
        if not match:
            raise ValueError('原始 SHA256SUMS 格式无效')
        expected, relative = match.groups()
        safe_relative(relative)
        if relative in seen or relative == 'SHA256SUMS':
            raise ValueError('原始校验表包含重复或自身路径')
        seen.add(relative)
        if hashes(checked_file(site, relative))[1] != expected:
            raise ValueError(f'原始 SHA256SUMS 校验失败：{relative}')
    if inventory is not None and seen != inventory - {'SHA256SUMS'}:
        raise ValueError('原始 SHA256SUMS 没有完整覆盖站点文件')
    return len(seen)


def build(repository: Path, output: Path) -> dict:
    repository = repository.resolve(strict=True)
    if output.exists() or output.is_symlink():
        raise ValueError(f'输出必须是新目录，拒绝覆盖：{output}')
    output = output.resolve()
    if output == repository or output in repository.parents:
        raise ValueError('输出不能是仓库目录或其上级目录')
    if repository in output.parents and output.relative_to(repository).parts[0] in {'site', 'source-chunks', 'tools', '.github'}:
        raise ValueError('输出不能写入源码目录')
    manifest = json.loads(checked_file(repository, 'source-manifest.json').read_text(encoding='utf-8'))
    if manifest.get('format') != 1 or not isinstance(manifest.get('files'), list):
        raise ValueError('不支持的源清单格式')
    paths = set()
    for record in manifest['files']:
        validate_record(record)
        relative = record.get('path')
        safe_relative(relative)
        if relative in paths:
            raise ValueError(f'重复站点路径：{relative}')
        paths.add(relative)
        if record.get('storage') == 'file':
            if record.get('source') != 'site/' + relative:
                raise ValueError('普通源文件路径不匹配')
            checked_file(repository, record['source'])
        elif record.get('storage') == 'chunks':
            chunks = record.get('chunks')
            if not isinstance(chunks, list) or not chunks:
                raise ValueError('分块列表为空')
            total = 0
            for index, chunk in enumerate(chunks):
                validate_record(chunk)
                expected = f"source-chunks/{record['git_blob_sha']}/{index:04d}.part"
                if chunk.get('path') != expected or chunk['size'] == 0:
                    raise ValueError('分块路径或大小不匹配')
                checked_file(repository, chunk['path'])
                total += chunk['size']
            if total != record['size']:
                raise ValueError('分块总大小与原文件不匹配')
        else:
            raise ValueError('未知文件存储方式')
    if not {'index.html', '404.html', '.nojekyll', 'SHA256SUMS'} <= paths:
        raise ValueError('缺少必须的静态站点文件')
    output.mkdir(parents=True)
    try:
        for record in manifest['files']:
            target = output.joinpath(*safe_relative(record['path']).parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            if record['storage'] == 'file':
                source = checked_file(repository, record['source'])
                verify_record(source, record)
                shutil.copyfile(source, target)
            else:
                with target.open('xb') as destination:
                    for chunk in record['chunks']:
                        source = checked_file(repository, chunk['path'])
                        verify_record(source, chunk)
                        with source.open('rb') as stream:
                            shutil.copyfileobj(stream, destination, length=BUFFER_SIZE)
            verify_record(target, record)
        count = verify_original_checksums(output, paths)
        return {'site_files': len(paths), 'original_checksums_verified': count,
                'total_bytes': sum(record['size'] for record in manifest['files']),
                'output_directory': str(output)}
    except Exception:
        shutil.rmtree(output)
        raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repository', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--output-dir', type=Path, help='默认在仓库根目录创建新的 _site')
    args = parser.parse_args()
    try:
        output = args.output_dir or args.repository / '_site'
        print(json.dumps(build(args.repository, output), ensure_ascii=False, indent=2))
    except (ValueError, OSError, json.JSONDecodeError) as exc:
        parser.exit(1, f'构建失败：{exc}\n')


if __name__ == '__main__':
    main()
