<#
Crea una demo nueva en la carpeta de trabajo.
Uso:  nueva-demo.ps1 -Nombre "farmacia-x-replenisher" [-Plantilla replenisher|supplier|forecaster|vacia|…según assetsplantillas] [-Giro farmacia|abarrotes|ferreteria|autopartes|moda|otro] [-Carpeta .\demos]
- Copia la base compartida (_base) una sola vez a <Carpeta>\_base.
- Crea <Carpeta>\<Nombre>\index.html desde la plantilla.
- Giro: datos ficticios (categorías, sucursales, productos). Por omisión: farmacia para replenisher, abarrotes para supplier.
  "otro" copia farmacia a <Nombre>\datos.js para que se reescriba con el giro pedido.
- Copia la capa de interactividad (demo-interactiva.js: descargar e imprimir funcionan) y la enlaza en la demo.
- Crea CLAUDE.md en la carpeta de trabajo (padre de <Carpeta>) si no existe, con las reglas fijas del plugin.
- Anota la demo en <Carpeta>\INDEX.md.
Imprime la ruta del index.html.
#>
param(
  [Parameter(Mandatory = $true)][string]$Nombre,
  [string]$Plantilla = "replenisher",
  [ValidateSet("", "farmacia", "abarrotes", "ferreteria", "autopartes", "moda", "otro")][string]$Giro = "",
  [string]$Carpeta = ".\demos"
)
$ErrorActionPreference = "Stop"
$skill = Split-Path -Parent $PSScriptRoot
$Nombre = ($Nombre.ToLower() -replace "[^a-z0-9\-]+", "-").Trim("-")
New-Item -ItemType Directory -Force $Carpeta | Out-Null
$Carpeta = (Resolve-Path $Carpeta).Path

$base = Join-Path $Carpeta "_base"
if (-not (Test-Path $base)) { Copy-Item (Join-Path $skill "assets\base") $base -Recurse }
if (-not (Test-Path (Join-Path $base "datos"))) { Copy-Item (Join-Path $skill "assets\datos") (Join-Path $base "datos") -Recurse }

if (-not (Test-Path (Join-Path $base "demo-interactiva.js"))) { Copy-Item (Join-Path $skill "assets\extras\demo-interactiva.js") $base }

# Reglas fijas en la carpeta de trabajo, para no volver a explicarlas en cada demo ni en cada conversación.
$trabajo = Split-Path -Parent $Carpeta
$claudeMd = Join-Path $trabajo "CLAUDE.md"
if (-not (Test-Path $claudeMd)) { Copy-Item (Join-Path $skill "assets\plantilla-claude.md") $claudeMd }

$destino = Join-Path $Carpeta $Nombre
if (Test-Path $destino) { throw "Ya existe la demo '$Nombre'. Elige otro nombre o duplica la carpeta a mano." }
New-Item -ItemType Directory $destino | Out-Null
$index = Join-Path $destino "index.html"

if ($Plantilla -eq "vacia") {
@'
<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Demo Polydata</title>
  <link rel="stylesheet" href="../_base/vendor/fuentes.css" />
  <link rel="stylesheet" href="../_base/polydata.css" />
  <link rel="stylesheet" href="../_base/pantalla.css" />
  <script src="../_base/vendor/lucide.min.js"></script>
  <script src="../_base/vendor/chart.umd.min.js"></script>
  <script src="../_base/polydata.js"></script>
</head>
<body>
  <main class="pp-pagina">
    <section>
      <div id="titulo"></div>
      <div class="pp-cuerpo">
        <aside class="pp-lado"></aside>
        <div class="pp-contenido"><div id="contenido"></div></div>
      </div>
    </section>
  </main>
  <footer class="pd-footer">© Polydata 2026</footer>
  <script>
    PD.header({ destino: "body", modulo: "Nombre del módulo", iconoPD: "../_base/img/IconoPD.png", cliente: "../_base/img/Cliente_x.png", tabs: [], sesion: { correo: "usuario@cliente.mx" } });
    PD.seccion("#titulo", { titulo: "Título de la pantalla", subtitulo: ["Contexto"] });
  </script>
</body>
</html>
'@ | Set-Content $index -Encoding utf8
} else {
  $html = Get-Content (Join-Path $skill "assets\plantillas\$Plantilla.html") -Raw -Encoding utf8
  if ($Giro) {
    if ($Giro -eq "otro") {
      Copy-Item (Join-Path $skill "assets\datos\farmacia.js") (Join-Path $destino "datos.js")
      $html = $html -replace '\.\./_base/datos/[a-z]+\.js', 'datos.js'
    } else {
      $html = $html -replace '/datos/[a-z]+\.js', "/datos/$Giro.js"
    }
  }
  [IO.File]::WriteAllText($index, $html, (New-Object Text.UTF8Encoding($false)))
}

$contenido = [IO.File]::ReadAllText($index, [Text.Encoding]::UTF8)
if ($contenido -notmatch "demo-interactiva\.js") {
  $contenido = $contenido -replace '(<script src="\.\./_base/polydata\.js"></script>)', ('$1' + "`n  " + '<script src="../_base/demo-interactiva.js"></script>')
  [IO.File]::WriteAllText($index, $contenido, (New-Object Text.UTF8Encoding($false)))
}

$lista = Join-Path $Carpeta "INDEX.md"
if (-not (Test-Path $lista)) { "# Demos`n`n| Demo | Plantilla | Creada | Notas |`n|---|---|---|---|" | Set-Content $lista -Encoding utf8 }
"| [$Nombre]($Nombre/index.html) | $Plantilla$(if ($Giro) { " · $Giro" }) | $(Get-Date -Format yyyy-MM-dd) |  |" | Add-Content $lista -Encoding utf8
Write-Output $index
