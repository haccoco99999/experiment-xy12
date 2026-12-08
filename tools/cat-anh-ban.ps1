# Developer helper: cuts the wood pieces out of assets/ban-thi-nghiem.png (the table photo, 2336 x 1752)
# into assets/ban-*.jpg. Then run  node tools/make-bg-js.mjs  to embed them in js/three/bg-table.js.
# The rectangles are pixel areas of that photo: top surface, front edge, apron (rail under the top), a front leg.
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$src = [System.Drawing.Bitmap]::FromFile((Join-Path $root 'assets\ban-thi-nghiem.png'))
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 86L
function Save-Piece($name, $x, $y, $w, $h, $outW, $outH, $stack) {
  $bmp = New-Object System.Drawing.Bitmap $outW, $outH
  $g = [System.Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'
  $n = [Math]::Max(1, $stack); $sh = [int]($outH / $n)
  for ($k = 0; $k -lt $n; $k++) {
    # the top is seen at a slant, so it is short in the photo: stack strips (every other one mirrored) like planks
    $dest = New-Object System.Drawing.Rectangle 0, ($k * $sh), $outW, $sh
    if ($k % 2 -eq 1) { $dest = New-Object System.Drawing.Rectangle $outW, ($k * $sh), (-$outW), $sh }
    $g.DrawImage($src, $dest, (New-Object System.Drawing.Rectangle $x, $y, $w, $h), 'Pixel')
  }
  $g.Dispose(); $bmp.Save((Join-Path $root "assets\$name"), $codec, $ep); $bmp.Dispose()
}
Save-Piece 'ban-mat.jpg'   403 478 1537 262 1536 768 3
Save-Piece 'ban-canh.jpg'  150 774 2040  60 2048 128 1
Save-Piece 'ban-vien.jpg'  362 858 1618  44 2048 128 1
Save-Piece 'ban-chan.jpg'  264 905   86 640  128 768 1
$src.Dispose()
