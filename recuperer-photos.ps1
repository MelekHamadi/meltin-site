# Remplace les photos réduites par les originales, depuis le site en ligne.
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$site = "https://melt-in.store-m.workers.dev/Ressources/"
$photos = @(
  "C.jpg",
  "F.jpg",
  "N.jpg",
  "S-B.jpg",
  "baklawa''.jpg",
  "café''.jpg",
  "caramel''.jpg",
  "coffret12.jpg",
  "coffret16.jpg",
  "coffret25.jpg",
  "coffret48.jpg",
  "framboise''.jpg",
  "kunefa noisette.jpeg",
  "kunefa pistache.jpeg",
  "kunefa-n.jpeg",
  "kunefa-p.jpeg",
  "l.jpg",
  "m.jpg",
  "meltin.png",
  "oreo''.jpg",
  "pralinée-noisette''.jpg",
  "rocher''.jpg",
  "s.jpg",
  "sapin.jpg",
  "speculoos''.jpg"
)
foreach ($p in $photos) {
  $dest = Join-Path (Join-Path $PSScriptRoot "Ressources") $p
  $tmp = "$dest.tmp"
  Invoke-WebRequest -UseBasicParsing -Uri ($site + [Uri]::EscapeDataString($p)) -OutFile $tmp
  Move-Item -LiteralPath $tmp -Destination $dest -Force
  Write-Host "OK  $p"
}
Write-Host "Termine : $($photos.Count) photos originales en place."
