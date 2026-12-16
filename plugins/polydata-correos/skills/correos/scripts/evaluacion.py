"""Genera la página HTML con la que el equipo evalúa los estilos de correo.

Usa el mismo motor que crea los borradores, así que lo que se evalúa es exactamente lo que se enviaría.
Uso:  python correos.py evaluacion --salida evaluacion-estilos.html
"""
import json
import re
from pathlib import Path

import correos as c

# categoría -> (título para el equipo, archivo de ejemplo, qué mirar)
VISTAS = [
    ("alcance", "Alcance", "alcance.json", "Resumen de una reunión con puntos, acuerdos y siguientes pasos."),
    ("reentrenamiento", "Reentrenamiento ARM", "reentrenamiento.json", "Aviso mensual de que el módulo se reentrenó y qué cambió."),
    ("propuesta", "Propuestas", "propuesta.json", "Propuesta comercial con opciones de paquete y precio."),
    ("cobranza", "Cobranza", "cobranza.json", "Envío de facturas ARM del mes."),
    ("activacion", "Modificaciones ARM", "activacion-ajuste.json", "Ciclo del servicio (aquí, un ajuste de facturación)."),
]


def datos_pagina():
    categorias, usadas = [], set()
    for cat, nombre, archivo, que in VISTAS:
        d = json.loads((c.EJEMPLOS / archivo).read_text(encoding="utf-8"))
        estilos = []
        for clave, clase in c.ESTILOS.items():
            _, htm = c.construir(cat, clave, d)
            usadas.update(c.claves_img(htm))
            estilos.append({"clave": clave, "nombre": clase.nombre, "descripcion": clase.descripcion,
                            "se_siente": clase.se_siente, "costo": clase.costo,
                            "html": c.resolver_img(htm, "key", c.claves_img(htm))})
        categorias.append({"clave": cat, "nombre": nombre, "que": que, "estilos": estilos})
    return {"categorias": categorias, "imgs": {k: c.uri(k) for k in sorted(usadas)}}


def para_artifact(html):
    """El artifact envuelve la página en su propio documento: se quitan doctype, html, head, body y los meta."""
    html = re.sub(r"<!doctype html>\s*", "", html, flags=re.I)
    html = re.sub(r"<meta [^>]*>\s*", "", html)
    html = re.sub(r"</?(html|head|body)(\s[^>]*)?>\s*", "", html)   # exactas: no tocar <header>, <hr>, etc.
    return html


def generar(salida: Path, artifact: bool = False):
    datos = json.dumps(datos_pagina(), ensure_ascii=False).replace("</", "<\\/")
    html = PLANTILLA.replace("/*__DATOS__*/null", datos)
    salida.write_text(para_artifact(html) if artifact else html, encoding="utf-8")
    print("Página de evaluación:", salida.resolve(), f"({salida.stat().st_size // 1024} KB)")




PLANTILLA = Path(__file__).with_name("plantilla_evaluacion.html").read_text(encoding="utf-8")
