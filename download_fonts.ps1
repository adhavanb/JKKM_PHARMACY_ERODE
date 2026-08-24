$out = "c:\project\pharmacy\public\fonts"
New-Item -ItemType Directory -Force -Path $out | Out-Null

$fonts = @(
  # Poppins
  @{ url="https://fonts.gstatic.com/s/poppins/v21/pxiByp8kv8JHgFVrLCz7Z1xlFQ.woff2"; name="poppins-400.woff2" },
  @{ url="https://fonts.gstatic.com/s/poppins/v21/pxiByp8kv8JHgFVrLGT9Z1xlFQ.woff2"; name="poppins-500.woff2" },
  @{ url="https://fonts.gstatic.com/s/poppins/v21/pxiByp8kv8JHgFVrLEj6Z1xlFQ.woff2"; name="poppins-600.woff2" },
  @{ url="https://fonts.gstatic.com/s/poppins/v21/pxiByp8kv8JHgFVrLDD4Z1xlFQ.woff2"; name="poppins-700.woff2" },
  @{ url="https://fonts.gstatic.com/s/poppins/v21/pxiByp8kv8JHgFVrLFj_Z1xlFQ.woff2"; name="poppins-800.woff2" },
  # Poppins italic
  @{ url="https://fonts.gstatic.com/s/poppins/v21/pxiGyp8kv8JHgFVrJJLed3FBGPaTSQ.woff2"; name="poppins-400i.woff2" },
  @{ url="https://fonts.gstatic.com/s/poppins/v21/pxiGyp8kv8JHgFVrJJLucHFBGPaTSQ.woff2"; name="poppins-600i.woff2" },

  # Outfit
  @{ url="https://fonts.gstatic.com/s/outfit/v11/QGYyz_MVcBeNP4NjuGObqx1XmO1I4TC1C4G-EiAou6Y.woff2"; name="outfit-300.woff2" },
  @{ url="https://fonts.gstatic.com/s/outfit/v11/QGYyz_MVcBeNP4NjuGObqx1XmO1I4TC1O4G-EiAou6Y.woff2"; name="outfit-400.woff2" },
  @{ url="https://fonts.gstatic.com/s/outfit/v11/QGYyz_MVcBeNP4NjuGObqx1XmO1I4TC1CYG-EiAou6Y.woff2"; name="outfit-500.woff2" },
  @{ url="https://fonts.gstatic.com/s/outfit/v11/QGYyz_MVcBeNP4NjuGObqx1XmO1I4TC154G-EiAou6Y.woff2"; name="outfit-600.woff2" },
  @{ url="https://fonts.gstatic.com/s/outfit/v11/QGYyz_MVcBeNP4NjuGObqx1XmO1I4TC1s4G-EiAou6Y.woff2"; name="outfit-700.woff2" },

  # Manrope
  @{ url="https://fonts.gstatic.com/s/manrope/v15/xn7gYHE41ni1AdIRggqxSuXd.woff2"; name="manrope-400.woff2" },
  @{ url="https://fonts.gstatic.com/s/manrope/v15/xn7gYHE41ni1AdIRggexSuXd.woff2"; name="manrope-500.woff2" },
  @{ url="https://fonts.gstatic.com/s/manrope/v15/xn7gYHE41ni1AdIRggOzSuXd.woff2"; name="manrope-600.woff2" },
  @{ url="https://fonts.gstatic.com/s/manrope/v15/xn7gYHE41ni1AdIRggKzSuXd.woff2"; name="manrope-700.woff2" }
)

foreach ($font in $fonts) {
  $dest = Join-Path $out $font.name
  Write-Host "Downloading $($font.name)..."
  try {
    Invoke-WebRequest -Uri $font.url -OutFile $dest -ErrorAction Stop
    Write-Host "  OK ($([Math]::Round((Get-Item $dest).Length/1024,1)) KB)"
  } catch {
    Write-Host "  FAILED: $_"
  }
}
Write-Host "Done!"
