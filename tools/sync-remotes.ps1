<#
.SYNOPSIS
  把当前仓库同步到 GitHub(origin) 与 GitCode(gitcode) 两个远端。

.DESCRIPTION
  依次推送 main、全部分支与全部标签；任一远端失败不会中断另一个，最后汇总结果。
  凭据要求：
    - GitHub：Windows 凭据管理器已保存个人访问令牌（git credential approve）
    - GitCode：同上（host=gitcode.com，username=GitCode 用户名，password=个人访问令牌）

.EXAMPLE
  pwsh -File tools\sync-remotes.ps1
  pwsh -File tools\sync-remotes.ps1 -SkipBranches
#>
[CmdletBinding()]
param(
  [string[]]$Remotes = @('origin', 'gitcode'),
  [switch]$SkipBranches
)

$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$env:GIT_TERMINAL_PROMPT = '0'

$results = @()
foreach ($r in $Remotes) {
  $exists = (git remote) -contains $r
  if (-not $exists) {
    Write-Host "[skip] 远端 $r 未配置（git remote add $r <url>）" -ForegroundColor Yellow
    $results += [pscustomobject]@{ Remote = $r; Step = 'check'; Ok = $false; Detail = '远端不存在' }
    continue
  }

  Write-Host "==> $r : push main" -ForegroundColor Cyan
  $out = git push $r main 2>&1 | Out-String
  $ok = ($LASTEXITCODE -eq 0)
  Write-Host ($out.Trim()) -ForegroundColor $(if ($ok) { 'Green' } else { 'Red' })
  $results += [pscustomobject]@{ Remote = $r; Step = 'main'; Ok = $ok; Detail = ($out.Trim() -split "`n" | Select-Object -Last 1) }

  if (-not $SkipBranches) {
    Write-Host "==> $r : push --all" -ForegroundColor Cyan
    $out = git push $r --all 2>&1 | Out-String
    $ok = ($LASTEXITCODE -eq 0)
    $results += [pscustomobject]@{ Remote = $r; Step = 'branches'; Ok = $ok; Detail = ($out.Trim() -split "`n" | Select-Object -Last 1) }
  }

  Write-Host "==> $r : push --tags" -ForegroundColor Cyan
  $out = git push $r --tags 2>&1 | Out-String
  $ok = ($LASTEXITCODE -eq 0)
  $results += [pscustomobject]@{ Remote = $r; Step = 'tags'; Ok = $ok; Detail = ($out.Trim() -split "`n" | Select-Object -Last 1) }
}

Write-Host ""
Write-Host "==== 汇总 ====" -ForegroundColor Cyan
$results | Format-Table -AutoSize | Out-String | Write-Host

$failed = @($results | Where-Object { -not $_.Ok })
if ($failed.Count -gt 0) {
  Write-Host "有 $($failed.Count) 项失败，请检查凭据或网络" -ForegroundColor Red
  exit 1
}
Write-Host "全部同步完成" -ForegroundColor Green
