$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

function New-Docx($txtPath, $outPath) {
  $raw = [System.IO.File]::ReadAllText($txtPath, [System.Text.UTF8Encoding]::new($false))
  $marker = "---META---"
  $idx = $raw.IndexOf($marker)
  if ($idx -lt 0) { throw "no marker in $txtPath" }
  $body = $raw.Substring($idx + $marker.Length).TrimStart("`r","`n")

  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0
  $doc = $word.Documents.Add()
  $doc.PageSetup.TopMargin = 56
  $doc.PageSetup.BottomMargin = 56
  $doc.PageSetup.LeftMargin = 64
  $doc.PageSetup.RightMargin = 64

  $sel = $word.Selection
  $lines = $body -split "`r?`n"
  foreach ($line in $lines) {
    $size = 11; $bold = $false; $color = 2631720; $before = 1; $after = 3; $align = 0; $text = $line
    if ($line.StartsWith("H1|")) { $text = $line.Substring(3); $size = 20; $bold = $true; $color = 10040115; $before = 0; $after = 2; $align = 1 }
    elseif ($line.StartsWith("H2|")) { $text = $line.Substring(3); $size = 13; $bold = $true; $color = 10053222; $before = 6; $after = 2; $align = 1 }
    elseif ($line.StartsWith("H3|")) { $text = $line.Substring(3); $size = 13; $bold = $true; $color = 14343168; $before = 14; $after = 2; $align = 0 }
    elseif ($line.StartsWith("LEAD|")) { $text = $line.Substring(5); $size = 11; $bold = $false; $color = 5855577; $before = 0; $after = 6; $align = 0 }
    elseif ($line.StartsWith("Q|")) { $text = $line.Substring(2); $size = 12; $bold = $true; $color = 2631720; $before = 12; $after = 2; $align = 0 }
    elseif ($line.StartsWith("A|")) { $text = $line.Substring(2); $size = 12; $bold = $true; $color = 14343168; $before = 12; $after = 2; $align = 0 }
    elseif ($line.Trim() -eq "") { $text = ""; $size = 6; $before = 0; $after = 0 }

    $sel.Font.Name = "Calibri"
    $sel.Font.Size = $size
    $sel.Font.Bold = $(if ($bold) { -1 } else { 0 })
    $sel.Font.Italic = 0
    $sel.Font.Color = $color
    $sel.ParagraphFormat.Alignment = $align
    $sel.ParagraphFormat.SpaceBefore = $before
    $sel.ParagraphFormat.SpaceAfter = $after
    if ($text -ne "") { $sel.TypeText($text) }
    $sel.TypeParagraph()
  }

  $wdFormatXMLDocument = 12
  if (Test-Path -LiteralPath $outPath) { Remove-Item -LiteralPath $outPath -Force }
  # SaveAs2 avoids the [ref] psobject marshalling error on some Word builds
  $null = $doc.SaveAs2($outPath, $wdFormatXMLDocument)
  $doc.Close()
  $word.Quit()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null
  [GC]::Collect()
  Write-Output ("OK " + (Split-Path $outPath -Leaf))
}

Get-ChildItem "C:/Users/PC/.abacusai-bot/session-home/kampus_pazar/*.txt" | ForEach-Object {
  $out = Join-Path "C:/Users/PC/Downloads" ($_.BaseName + ".docx")
  New-Docx $_.FullName $out
}
Write-Output "DONE"
