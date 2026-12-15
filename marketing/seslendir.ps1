# Tanıtım videosu seslendirmesi: Windows'un kendi sesleriyle (OneCore, ör. Microsoft Tolga) metinleri WAV'a yazar. Bedava, internetsiz.
# Kullanım: powershell -ExecutionPolicy Bypass -File marketing/seslendir.ps1 -Girdi satirlar.json -Cikti klasor [-Dil tr-TR]
# satirlar.json: [{ "ad": "1-gul", "metin": "..." }, ...]  →  klasor/1-gul.wav
param([string]$Girdi, [string]$Cikti, [string]$Dil = 'tr-TR', [double]$Hiz = 1.05)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
# WinRT'nin IAsyncOperation'ını beklemek için .NET Task'a çevirir
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Bekle($op, [Type]$tur) { $t = $asTask.MakeGenericMethod($tur).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }

$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$ses = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.Language -eq $Dil } | Select-Object -First 1
if (-not $ses) { throw "$Dil dilinde ses yok: Windows Ayarlar > Zaman ve dil > Konuşma > Ses ekle" }
$s.Voice = $ses; $s.Options.SpeakingRate = $Hiz
New-Item -ItemType Directory -Force -Path $Cikti | Out-Null
foreach ($satir in (Get-Content -Raw -Encoding UTF8 $Girdi | ConvertFrom-Json)) {
  $akis = Bekle ($s.SynthesizeTextToStreamAsync($satir.metin)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $okuyucu = New-Object Windows.Storage.Streams.DataReader($akis.GetInputStreamAt(0))
  $boy = [uint32]$akis.Size; Bekle ($okuyucu.LoadAsync($boy)) ([uint32]) | Out-Null
  $bayt = New-Object byte[] $boy; $okuyucu.ReadBytes($bayt)
  [System.IO.File]::WriteAllBytes((Join-Path $Cikti ($satir.ad + '.wav')), $bayt)
  Write-Output ($satir.ad + ' ' + $boy)
}
