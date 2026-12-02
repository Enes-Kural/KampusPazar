param([string]$Txt, [string]$Out)
$ErrorActionPreference = "Stop"
$word = $null
try {
  $raw = [System.IO.File]::ReadAllText($Txt, [System.Text.UTF8Encoding]::new($false))
  $marker = "---META---"
  $idx = $raw.IndexOf($marker)
  $body = $raw.Substring($idx + $marker.Length).TrimStart([char]13, [char]10)

  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0
  $doc = $word.Documents.Add()
  $doc.PageSetup.TopMargin = 56
  $doc.PageSetup.BottomMargin = 56
  $doc.PageSetup.LeftMargin = 64
  $doc.PageSetup.RightMargin = 64
  $sel = $word.Selection

  foreach ($line in ($body -split "`r?`n")) {
    $size = 11; $bold = 0; $color = 2631720; $before = 1; $after = 3; $align = 0; $text = $line
    if ($line.StartsWith("H1|")) { $text = $line.Substring(3); $size = 20; $bold = -1; $color = 10040115; $before = 0; $after = 2; $align = 1 }
    elseif ($line.StartsWith("H2|")) { $text = $line.Substring(3); $size = 13; $bold = -1; $color = 10053222; $before = 6; $after = 2; $align = 1 }
    elseif ($line.StartsWith("H3|")) { $text = $line.Substring(3); $size = 13; $bold = -1; $color = 14343168; $before = 14; $after = 2 }
    elseif ($line.StartsWith("LEAD|")) { $text = $line.Substring(5); $color = 5855577; $before = 0; $after = 6 }
    elseif ($line.StartsWith("Q|")) { $text = $line.Substring(2); $size = 12; $bold = -1; $before = 12; $after = 2 }
    elseif ($line.StartsWith("A|")) { $text = $line.Substring(2); $size = 12; $bold = -1; $color = 14343168; $before = 12; $after = 2 }
    elseif ($line.Trim() -eq "") { $text = ""; $size = 6; $before = 0; $after = 0 }
    $sel.Font.Name = "Calibri"
    $sel.Font.Size = $size
    $sel.Font.Bold = $bold
    $sel.Font.Italic = 0
    $sel.Font.Color = $color
    $sel.ParagraphFormat.Alignment = $align
    $sel.ParagraphFormat.SpaceBefore = $before
    $sel.ParagraphFormat.SpaceAfter = $after
    if ($text -ne "") { $sel.TypeText($text) }
    $sel.TypeParagraph()
  }
  if (Test-Path -LiteralPath $Out) { Remove-Item -LiteralPath $Out -Force }
  $doc.SaveAs2($Out, 12)
  $doc.Close($false)
  Write-Output "OK"
} finally {
  if ($word) { $word.Quit() }
}
