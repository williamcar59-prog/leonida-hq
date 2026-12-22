# Gera os ícones do PWA (Leonida HQ) sem dependências externas.
Add-Type -AssemblyName System.Drawing
$outDir = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function New-Icon {
  param([int]$Size, [string]$Name, [bool]$Maskable = $false)
  $bmp = New-Object System.Drawing.Bitmap($Size, $Size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
  $c1 = [System.Drawing.Color]::FromArgb(255, 255, 79, 184)
  $c2 = [System.Drawing.Color]::FromArgb(255, 120, 92, 255)
  $c3 = [System.Drawing.Color]::FromArgb(255, 37, 230, 207)
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $c1, $c3, 35)
  $blend = New-Object System.Drawing.Drawing2D.ColorBlend(3)
  $blend.Colors = @($c1, $c2, $c3)
  $blend.Positions = @(0.0, 0.55, 1.0)
  $brush.InterpolationColors = $blend
  $g.FillRectangle($brush, $rect)

  # círculos decorativos de fundo
  $dark = [System.Drawing.Color]::FromArgb(38, 8, 6, 15)
  $b1 = New-Object System.Drawing.SolidBrush($dark)
  $pad = if ($Maskable) { [int]($Size * 0.16) } else { [int]($Size * 0.12) }
  if ($Maskable) {
    $g.FillEllipse($b1, [int]($Size * 0.58), [int](-$Size * 0.12), [int]($Size * 0.62), [int]($Size * 0.62))
    $g.FillEllipse($b1, [int](-$Size * 0.18), [int]($Size * 0.62), [int]($Size * 0.55), [int]($Size * 0.55))
  }

  # "LH" em negrito, cor escura
  $fontSize = [single]($Size * 0.34)
  $font = New-Object System.Drawing.Font('Segoe UI', $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $txtBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 22, 10, 30))
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Center
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
  $g.DrawString('LH', $font, $txtBrush, (New-Object System.Drawing.RectangleF(0, [single](-$Size * 0.02), $Size, $Size)), $sf)

  # faixa inferior "GTA 6"
  $small = New-Object System.Drawing.Font('Segoe UI', [single]($Size * 0.105), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $g.DrawString('GTA 6', $small, $txtBrush, (New-Object System.Drawing.RectangleF(0, [single]($Size * 0.62), $Size, [single]($Size * 0.3))), $sf)

  $path = Join-Path $outDir $Name
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

New-Icon -Size 192 -Name 'icon-192.png'
New-Icon -Size 512 -Name 'icon-512.png'
New-Icon -Size 512 -Name 'maskable-512.png' -Maskable $true
New-Icon -Size 180 -Name 'apple-touch-icon.png'

$svg = @'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff4fb8"/><stop offset=".55" stop-color="#785cff"/><stop offset="1" stop-color="#25e6cf"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#g)"/>
  <text x="32" y="37" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="26" fill="#160a1e">LH</text>
  <text x="32" y="52" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="8.5" fill="#160a1e">GTA 6</text>
</svg>
'@
Set-Content -Path (Join-Path $PSScriptRoot '..\public\favicon.svg') -Value $svg -Encoding UTF8
Get-ChildItem $outDir | ForEach-Object { "{0}  {1:N0} KB" -f $_.Name, ($_.Length / 1KB) }
