#!/usr/bin/env node
/**
 * check-env.mjs — DSH 插件开发工作流的环境自检
 *
 * 预期:一次报出 Node 版本、脚手架、桌面 CLI、内置资产四项状态,不中断、不提问。
 * 通过标准(退出码):
 *   0 = 全部通过
 *   1 = 有版本错位(能跑,但可能装错版本线)
 *   2 = 跑不动(关键组件缺失,先补环境)
 *   3 = 疑似过时(内置资产路径不存在,本工作流需要刷新)
 * 最后验证:2026-11-29 · Windows · Node 22.23.4
 */

import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const nodeDir = dirname(process.execPath);

const results = [];
const add = (name, level, detail) => results.push({ name, level, detail });

// 1) Node 版本
{
  const raw = process.versions.node;
  const [maj, min] = raw.split('.').map(Number);
  const ok = (maj === 22 && min >= 19) || maj >= 24;
  add(
    'Node.js',
    ok ? 'ok' : 'fail',
    ok ? `v${raw} 满足 22.19+ / 24+` : `v${raw} 不满足要求,需要 22.19+ 或 24+`,
  );
}

// 2) 脚手架
{
  const shim = join(nodeDir, 'create-dsh-plugin.cmd');
  const alt = join(nodeDir, 'create-dsh-plugin');
  if (existsSync(shim) || existsSync(alt)) {
    add('create-dsh-plugin', 'ok', `已安装:${existsSync(shim) ? shim : alt}`);
  } else {
    add('create-dsh-plugin', 'fail', '未找到,先跑 npm install -g create-dsh-plugin');
  }
}

// 3) 桌面版 CLI(必须与 app 同版本)
{
  const desk = join(
    process.env.LOCALAPPDATA || '',
    'Programs',
    'DeepSeek Harness',
    'resources',
    'runtime',
    'cli',
    'bin',
    'dsh.cmd',
  );
  if (!existsSync(desk)) {
    add('桌面版 dsh CLI', 'fail', `未找到 ${desk};装插件这一步会跑不动`);
  } else {
    const r = spawnSync(`"${desk}" --version`, { shell: true, encoding: 'utf8' });
    const ver = (r.stdout || '').trim().split(/\r?\n/).pop() || '未知';
    add('桌面版 dsh CLI', 'ok', `${ver}(装插件用这个,不要用 PATH 上的 dsh)`);
  }
}

// 4) 内置资产
{
  const required = [
    'vendor/dsh-plugin-authoring/ENTRY.md',
    'vendor/dsh-plugin-authoring/references/contracts.md',
    'vendor/dsh-plugin-authoring/references/pitfalls.md',
    'vendor/dsh-plugin-authoring/references/checklist.md',
    'vendor/dsh-plugin-authoring/references/publish.md',
    'vendor/dsh-plugin-authoring/template/package.json',
    'vendor/dsh-plugin-authoring/tools/new-plugin.mjs',
  ];
  const missing = required.filter((p) => !existsSync(join(skillRoot, p)));
  if (missing.length === 0) {
    add('内置资产', 'ok', `${required.length} 个关键文件齐全`);
  } else {
    add('内置资产', 'stale', `缺 ${missing.length} 个:${missing.join(', ')}`);
  }
}

// 输出
const strict = process.argv.includes('--strict');
console.log('DSH 插件开发 · 环境自检');
console.log('');
for (const r of results) {
  const mark = r.level === 'ok' ? '✓' : r.level === 'fail' ? '✗' : '!';
  console.log(`${mark} ${r.name}:${r.detail}`);
}
console.log('');

const failed = results.filter((r) => r.level === 'fail');
const stale = results.filter((r) => r.level === 'stale');

if (stale.length) {
  console.log(`结论：疑似过时（退出码 3：${stale.length} 项内置资产找不到，本工作流需要刷新）`);
  process.exit(3);
}
if (failed.length) {
  console.log(`结论：跑不动（退出码 2：${failed.length} 项缺失，先补环境再开工）`);
  process.exit(2);
}
if (strict) {
  console.log(`结论：通过（退出码 0：${results.length} 项全部通过，strict 模式）`);
} else {
  console.log(`结论：通过（退出码 0：${results.length} 项全部通过）`);
}
process.exit(0);
