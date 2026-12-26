# Protocol: one base64(UTF-8 text) line in, one "OK <base64 wav>" or "ERR <base64 message>" line out.
param([string]$Voice)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$utf8 = New-Object System.Text.UTF8Encoding $false
$startupError = $null
try { $synth.SelectVoice($Voice) } catch { $startupError = "Voice not available: $Voice" }

while ($null -ne ($line = [Console]::In.ReadLine())) {
  try {
    if ($startupError) { throw $startupError }
    $text = $utf8.GetString([Convert]::FromBase64String($line))
    $stream = New-Object System.IO.MemoryStream
    $synth.SetOutputToWaveStream($stream)
    $synth.Speak($text)
    $synth.SetOutputToNull()
    [Console]::Out.WriteLine('OK ' + [Convert]::ToBase64String($stream.ToArray()))
  } catch {
    [Console]::Out.WriteLine('ERR ' + [Convert]::ToBase64String($utf8.GetBytes($_.Exception.Message)))
  }
}
