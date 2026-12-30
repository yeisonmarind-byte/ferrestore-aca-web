# -*- coding: utf-8 -*-
"""
Genera para ACA Ingeniería Web (FerreStore):
1) docs/diagrama_arquitectura.png (sin solapamientos)
2) docs/diagrama_mer.png
3) docs/Informe_ACA_IngenieriaWeb.docx (Portada profesional + tipografía Segoe UI + datos reales)
4) docs/Guion_Video_ACA_IngenieriaWeb.pdf
"""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_COLOR_INDEX
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml

DOCS_DIR = os.path.dirname(os.path.abspath(__file__))
ARCH_PNG = os.path.join(DOCS_DIR, "diagrama_arquitectura.png")
MER_PNG = os.path.join(DOCS_DIR, "diagrama_mer.png")
OUT_DOCX = os.path.join(DOCS_DIR, "Informe_ACA_IngenieriaWeb.docx")

# ==============================================================================
# 1. DIAGRAMA DE ARQUITECTURA + CLOUD FREE TIER (espaciado limpio)
# ==============================================================================
fig, ax = plt.subplots(figsize=(10.2, 4.5))
ax.set_xlim(0, 11.2)
ax.set_ylim(0, 4.6)
ax.axis("off")
ax.set_title(
    "Arquitectura Full-Stack Desacoplada — FerreStore Global (Cloud Free Tier)",
    fontsize=12.5, fontweight="bold", color="#0f172a", pad=10
)

def box(x, y, w, h, title, body, fc, ec):
    p = FancyBboxPatch(
        (x, y), w, h, boxstyle="round,pad=0.10,rounding_size=0.16",
        facecolor=fc, edgecolor=ec, linewidth=1.8
    )
    ax.add_patch(p)
    ax.text(x + w/2, y + h - 0.25, title, ha="center", va="top", fontsize=9.3, fontweight="bold", color="#0f172a")
    ax.text(x + w/2, y + h/2 - 0.22, body, ha="center", va="center", fontsize=7.9, color="#334155", linespacing=1.35)

box(0.25, 1.35, 2.15, 2.25, "1. Cliente Web\n(Navegador)", "Móvil / Tablet / PC\nDiseño Responsivo\nValidaciones UI", "#eff6ff", "#2563eb")
box(3.05, 1.35, 2.30, 2.25, "2. Frontend (GCP)\nFirebase Hosting", "React 19 + Vite\nTailwind CSS\nSPA Desacoplada\nHTTPS (Free Tier)", "#fff7ed", "#ea580c")
box(6.05, 1.35, 2.30, 2.25, "3. Backend API REST\nNode.js + Express", "CRUD + JWT + Helmet\nCORS + Swagger\nJest & Supertest\nCódigos HTTP", "#f0fdf4", "#16a34a")
box(9.00, 1.35, 1.95, 2.25, "4. Base de Datos\nPostgreSQL", "usuarios\ncategorias\nproductos\npedidos / detalle", "#faf5ff", "#7c3aed")
box(3.05, 0.15, 7.90, 0.78, "Calidad (QA) y DevOps", "GitHub (Control de versiones)   |   Postman (10 peticiones + aserciones)   |   Jest + Supertest (6 tests)", "#f8fafc", "#64748b")

for x1, x2, lbl in [(2.52, 2.93, "HTTPS"), (5.47, 5.93, "JSON\nREST"), (8.47, 8.88, "SQL\nPool")]:
    ax.annotate("", xy=(x2, 2.48), xytext=(x1, 2.48), arrowprops=dict(arrowstyle="<->", lw=1.8, color="#334155"))
    ax.text((x1 + x2)/2, 2.75, lbl, ha="center", va="bottom", fontsize=7.0, fontweight="bold", color="#0f172a")

fig.tight_layout()
fig.savefig(ARCH_PNG, dpi=180)
plt.close(fig)

# ==============================================================================
# 2. DIAGRAMA MER (MODELO ENTIDAD-RELACIÓN)
# ==============================================================================
fig, ax = plt.subplots(figsize=(10.2, 4.5))
ax.set_xlim(0, 10.2)
ax.set_ylim(0, 4.6)
ax.axis("off")
ax.set_title(
    "Modelo Entidad-Relación (MER) — Base de Datos ferrestore_db (PostgreSQL)",
    fontsize=12.5, fontweight="bold", color="#0f172a", pad=10
)

def ent(x, y, w, h, name, fields, color):
    p = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.06,rounding_size=0.12", facecolor="#ffffff", edgecolor=color, linewidth=1.8)
    ax.add_patch(p)
    hdr = FancyBboxPatch((x, y + h - 0.42), w, 0.42, boxstyle="round,pad=0.02,rounding_size=0.10", facecolor=color, edgecolor=color)
    ax.add_patch(hdr)
    ax.text(x + w/2, y + h - 0.21, name, ha="center", va="center", fontsize=9, fontweight="bold", color="white")
    ax.text(x + 0.12, y + h - 0.56, "\n".join(fields), ha="left", va="top", fontsize=7.6, family="monospace", color="#1e293b", linespacing=1.35)

ent(0.3, 2.4, 2.05, 1.80, "categorias", ["PK id (SERIAL)", "   nombre", "   slug", "   descripcion"], "#ea580c")
ent(2.95, 2.0, 2.35, 2.20, "productos", ["PK id (SERIAL)", "   sku (UNIQUE)", "   nombre", "   precio (NUMERIC)", "   stock (INT)", "FK categoria_id"], "#2563eb")
ent(5.95, 2.0, 2.25, 2.20, "detalle_pedidos", ["PK id (SERIAL)", "FK pedido_id", "FK producto_id", "   cantidad", "   precio_unitario", "   subtotal"], "#059669")
ent(5.95, 0.15, 2.25, 1.55, "pedidos", ["PK id (SERIAL)", "   numero_orden", "FK usuario_id", "   cliente_nombre", "   estado / total"], "#7c3aed")
ent(2.95, 0.15, 2.35, 1.55, "usuarios", ["PK id (SERIAL)", "   nombre", "   email (UNIQUE)", "   password_hash", "   rol (admin/cliente)"], "#475569")

ax.annotate("", xy=(2.88, 3.1), xytext=(2.40, 3.1), arrowprops=dict(arrowstyle="-|>", lw=1.6, color="#ea580c"))
ax.text(2.64, 3.25, "1:N", fontsize=8, fontweight="bold")
ax.annotate("", xy=(5.88, 3.1), xytext=(5.35, 3.1), arrowprops=dict(arrowstyle="-|>", lw=1.6, color="#2563eb"))
ax.text(5.62, 3.25, "1:N", fontsize=8, fontweight="bold")
ax.annotate("", xy=(7.07, 1.95), xytext=(7.07, 1.72), arrowprops=dict(arrowstyle="-|>", lw=1.6, color="#7c3aed"))
ax.text(7.20, 1.82, "1:N", fontsize=8, fontweight="bold")
ax.annotate("", xy=(5.88, 0.9), xytext=(5.35, 0.9), arrowprops=dict(arrowstyle="-|>", lw=1.6, color="#475569"))
ax.text(5.62, 1.05, "1:N", fontsize=8, fontweight="bold")

fig.tight_layout()
fig.savefig(MER_PNG, dpi=180)
plt.close(fig)

# ==============================================================================
# 3. INFORME FINAL EN WORD (DISEÑO PROFESIONAL Y LIMPIO)
# ==============================================================================
d = docx.Document()
NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'

# Fuente base Segoe UI en todo el documento
normal_style = d.styles["Normal"]
normal_style.font.name = "Segoe UI"
normal_style.font.size = Pt(10.5)
normal_style.font.color.rgb = RGBColor(0x1E, 0x29, 0x3B)

for s in d.sections:
    s.top_margin = Inches(0.75)
    s.bottom_margin = Inches(0.75)
    s.left_margin = Inches(0.85)
    s.right_margin = Inches(0.85)

def shade_cell(cell, hex_color):
    cell._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {NS} w:val="clear" w:color="auto" w:fill="{hex_color}"/>'))

def pad_cell(cell, top=100, bottom=100, left=140, right=140):
    cell._tc.get_or_add_tcPr().append(parse_xml(
        f'<w:tcMar {NS}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/>'
        f'<w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>'
    ))

def set_borders(tbl, color="CBD5E1"):
    tbl._tbl.tblPr.append(parse_xml(f'<w:tblBorders {NS}>' + ''.join(
        f'<w:{s} w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        for s in ("top", "left", "bottom", "right", "insideH", "insideV")) + '</w:tblBorders>'))

def add_h1(txt):
    p = d.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.keep_with_next = True
    p._p.get_or_add_pPr().append(parse_xml(f'<w:pBdr {NS}><w:bottom w:val="single" w:sz="12" w:space="4" w:color="EA580C"/></w:pBdr>'))
    r = p.add_run(txt)
    r.font.name = "Segoe UI"
    r.font.size = Pt(14)
    r.bold = True
    r.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
    return p

def add_h2(txt):
    p = d.add_paragraph()
    p.paragraph_format.space_before = Pt(9)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(txt)
    r.font.name = "Segoe UI"
    r.font.size = Pt(11.5)
    r.bold = True
    r.font.color.rgb = RGBColor(0xEA, 0x58, 0x0C)
    return p

def add_p(txt, bold=False, hl=False, size=10.3, align=WD_ALIGN_PARAGRAPH.JUSTIFY, after=5, color=None):
    p = d.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.18
    r = p.add_run(txt)
    r.font.name = "Segoe UI"
    r.bold = bold
    r.font.size = Pt(size)
    if color:
        r.font.color.rgb = color
    if hl:
        r.font.highlight_color = WD_COLOR_INDEX.YELLOW
    return p

def add_table(headers, rows, col_widths=None):
    t = d.add_table(rows=1 + len(rows), cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_borders(t, "E2E8F0")
    for ci, h in enumerate(headers):
        c = t.rows[0].cells[ci]
        if col_widths: c.width = Inches(col_widths[ci])
        shade_cell(c, "0F172A")
        pad_cell(c, 90, 90, 110, 110)
        p = c.paragraphs[0]
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h)
        r.font.name = "Segoe UI"
        r.bold = True
        r.font.size = Pt(9.2)
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    for ri, row in enumerate(rows, 1):
        bg = "F8FAFC" if ri % 2 == 0 else "FFFFFF"
        for ci, val in enumerate(row):
            c = t.rows[ri].cells[ci]
            if col_widths: c.width = Inches(col_widths[ci])
            shade_cell(c, bg)
            pad_cell(c, 75, 75, 110, 110)
            p = c.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            r = p.add_run(val)
            r.font.name = "Segoe UI"
            r.font.size = Pt(9.0)
            if val.startswith("[Pegar"):
                r.font.highlight_color = WD_COLOR_INDEX.YELLOW
    sp = d.add_paragraph()
    sp.paragraph_format.space_after = Pt(3)

def add_placeholder_box(texto):
    t = d.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_borders(t, "F59E0B")
    c = t.rows[0].cells[0]
    c.width = Inches(6.6)
    shade_cell(c, "FFFBEB")
    pad_cell(c, 120, 120, 160, 160)
    p = c.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run(texto)
    r.font.name = "Segoe UI"
    r.bold = True
    r.font.size = Pt(9.5)
    r.font.color.rgb = RGBColor(0x92, 0x40, 0x0E)
    d.add_paragraph().paragraph_format.space_after = Pt(3)

# ==================== 1. PORTADA INSTITUCIONAL ====================
banner = d.add_table(rows=1, cols=1)
banner.alignment = WD_TABLE_ALIGNMENT.CENTER
set_borders(banner, "0F172A")
bc = banner.rows[0].cells[0]
bc.width = Inches(6.8)
shade_cell(bc, "0F172A")
pad_cell(bc, 220, 220, 200, 200)
bp1 = bc.paragraphs[0]
bp1.alignment = WD_ALIGN_PARAGRAPH.CENTER
bp1.paragraph_format.space_after = Pt(4)
br1 = bp1.add_run("CORPORACIÓN UNIFICADA NACIONAL DE EDUCACIÓN SUPERIOR (CUN)")
br1.font.name = "Segoe UI"; br1.bold = True; br1.font.size = Pt(12.5); br1.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

bp2 = bc.add_paragraph()
bp2.alignment = WD_ALIGN_PARAGRAPH.CENTER
bp2.paragraph_format.space_after = Pt(0)
br2 = bp2.add_run("ACTIVIDAD DE CONOCIMIENTO APLICADO (ACA) — INGENIERÍA WEB")
br2.font.name = "Segoe UI"; br2.bold = True; br2.font.size = Pt(10.5); br2.font.color.rgb = RGBColor(0xFB, 0x92, 0x3C)

d.add_paragraph().paragraph_format.space_after = Pt(18)

add_p("PROYECTO FULL-STACK CON DESPLIEGUE EN LA NUBE (FREE TIER)", bold=True, size=10,
      align=WD_ALIGN_PARAGRAPH.CENTER, after=6, color=RGBColor(0x64, 0x74, 0x8B))

pt = add_p(
    "FerreStore Global:\nPlataforma Web Full-Stack para Gestión de Ferretería con Arquitectura Desacoplada, Despliegue en Google Cloud y Suite QA",
    bold=True, size=18, align=WD_ALIGN_PARAGRAPH.CENTER, after=22, color=RGBColor(0x0F, 0x17, 0x2A)
)

# Caja de datos institucionales en la portada
meta = d.add_table(rows=6, cols=2)
meta.alignment = WD_TABLE_ALIGNMENT.CENTER
set_borders(meta, "CBD5E1")
datos_portada = [
    ("Estudiante", "Yeison Albeiro Marín Durán"),
    ("Modalidad", "Individual (Diseño, Backend, Frontend, Cloud y QA)"),
    ("Número de Ficha", "56666"),
    ("Programa Académico", "Ingeniería de Sistemas"),
    ("Asignatura / Docente", "Ingeniería Web — Prof. Pedro Daniel Ospina Arias"),
    ("Fecha de Entrega", "30 de diciembre de 2026"),
]
for idx, (k, v) in enumerate(datos_portada):
    bg = "F8FAFC" if idx % 2 == 0 else "FFFFFF"
    c0, c1 = meta.rows[idx].cells[0], meta.rows[idx].cells[1]
    c0.width = Inches(2.2); c1.width = Inches(4.4)
    shade_cell(c0, "EFF6FF"); shade_cell(c1, bg)
    pad_cell(c0, 100, 100, 140, 140); pad_cell(c1, 100, 100, 140, 140)
    r0 = c0.paragraphs[0].add_run(k); r0.font.name = "Segoe UI"; r0.bold = True; r0.font.size = Pt(10); c0.paragraphs[0].paragraph_format.space_after = Pt(0)
    r1 = c1.paragraphs[0].add_run(v); r1.font.name = "Segoe UI"; r1.bold = (idx == 0); r1.font.size = Pt(10); c1.paragraphs[0].paragraph_format.space_after = Pt(0)

d.add_paragraph().paragraph_format.space_after = Pt(24)
add_p("Repositorio GitHub: https://github.com/yeisonmarind-byte/ferrestore-aca-web", size=9.2, align=WD_ALIGN_PARAGRAPH.CENTER, after=2, color=RGBColor(0x47, 0x55, 0x69))
add_p("Aplicación en la Nube: https://ferrestore-web.web.app", size=9.2, align=WD_ALIGN_PARAGRAPH.CENTER, after=0, color=RGBColor(0xEA, 0x58, 0x0C), bold=True)

d.add_page_break()

# ==================== 2. INTRODUCCIÓN Y ALCANCE ====================
add_h1("2. Introducción y Alcance")
add_p("En el comercio moderno de ferretería y suministros industriales, la gestión manual de inventarios y cotizaciones provoca errores de stock, demoras en la atención y falta de trazabilidad sobre las órdenes. Para dar solución a este problema se diseñó e implementó desde cero FerreStore Global, una aplicación web Full-Stack desacoplada que articula una capa de presentación responsiva en React, una API RESTful segura en Node.js/Express y persistencia relacional en PostgreSQL.")

add_h2("2.1. Requerimientos Funcionales y No Funcionales")
add_table(
    ["Código", "Tipo", "Descripción del Requerimiento"],
    [
        ["RF-01", "Funcional", "Catálogo dinámico con búsqueda por SKU/marca, filtros por categoría, ordenamiento ágil y conversión COP/USD."],
        ["RF-02", "Funcional", "Vista de detalle técnico, favoritos, calculadora de materiales por m², carrito persistente y checkout transaccional."],
        ["RF-03", "Funcional", "Rastreo de pedidos por código de orden (ORD-...) y Panel Administrativo JWT con CRUD completo de productos y pedidos."],
        ["RNF-01", "No Funcional", "Arquitectura desacoplada Frontend/Backend, diseño responsivo (móvil, tableta, escritorio) y HTTPS en capa gratuita."],
        ["RNF-02", "No Funcional", "Documentación interactiva OpenAPI (/api-docs Swagger) y validación automatizada (Jest + Supertest + Postman)."],
    ],
    [0.8, 1.1, 4.9]
)

# ==================== 3. ARQUITECTURA WEB Y ORGANIZACIÓN ====================
add_h1("3. Arquitectura Web y Organización")
add_p("La plataforma implementa una arquitectura Cliente-Servidor en capas independientes: Frontend SPA alojado en la red CDN global de Firebase Hosting (Google Cloud), Backend API RESTful con Express y base de datos relacional en PostgreSQL.")

p_img1 = d.add_paragraph()
p_img1.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_img1.paragraph_format.space_after = Pt(2)
p_img1.add_run().add_picture(ARCH_PNG, width=Inches(6.5))
add_p("Figura 1. Arquitectura Full-Stack Desacoplada y Despliegue Cloud Free Tier.", size=9, align=WD_ALIGN_PARAGRAPH.CENTER, after=8, color=RGBColor(0x47, 0x55, 0x69))

add_h2("3.1. Modelo Entidad-Relación (MER)")
p_img2 = d.add_paragraph()
p_img2.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_img2.paragraph_format.space_after = Pt(2)
p_img2.add_run().add_picture(MER_PNG, width=Inches(6.5))
add_p("Figura 2. Modelo Entidad-Relación de la base de datos ferrestore_db (5 entidades).", size=9, align=WD_ALIGN_PARAGRAPH.CENTER, after=8, color=RGBColor(0x47, 0x55, 0x69))

add_h2("3.2. Stack Tecnológico y Trazabilidad de Desarrollo (Modalidad Individual)")
add_table(
    ["Capa / Área", "Tecnologías Seleccionadas", "Trazabilidad de Commits en GitHub (yeisonmarind-byte)"],
    [
        ["Base de Datos", "PostgreSQL 18 (schema.sql + seed.js)", "chore(db): esquema relacional PostgreSQL e infraestructura inicial"],
        ["Backend API", "Node.js, Express, pg Pool, JWT, bcrypt, Helmet, Swagger", "feat(backend): API RESTful Express, CRUD productos/pedidos, JWT y Swagger"],
        ["Frontend", "React 19, Vite, Tailwind CSS, Lucide Icons", "feat(frontend) / feat(ui) / fix(assets): 8 vistas responsivas e imágenes"],
        ["Cloud Free Tier", "Google Cloud Platform — Firebase Hosting (Spark)", "feat(cloud) / docs(cloud): modo híbrido global y despliegue HTTPS"],
        ["Calidad (QA)", "Jest + Supertest (6 tests), Postman (10 peticiones)", "test(qa): suite Jest/Supertest y colección Postman con aserciones"],
    ],
    [1.3, 2.5, 3.0]
)

# ==================== 4. DESARROLLO FRONTEND Y BACKEND ====================
add_h1("4. Desarrollo Frontend y Backend")
add_h2("4.1. Módulos del Frontend (React + Tailwind CSS)")
add_p("Se desarrollaron 8 vistas integradas dinámicamente: (1) Catálogo Global con buscador, filtros y selector COP/USD; (2) Detalle de Producto; (3) Carrito y Checkout con validación de correo/teléfono y comprobante imprimible; (4) Rastreador de Pedidos en vivo; (5) Calculadora de Materiales por m²; (6) Favoritos; (7) Autenticación JWT; y (8) Panel Administrativo CRUD.")
add_placeholder_box("[ESPACIO PARA CAPTURAS: Pegar aquí captura de https://ferrestore-web.web.app en Escritorio y en Vista Móvil (F12)]")

add_h2("4.2. Endpoints Implementados en la API RESTful (/api-docs Swagger)")
add_table(
    ["Método", "Endpoint", "Descripción Funcional", "Códigos HTTP"],
    [
        ["GET", "/api/health", "Estado del servidor y conexión a PostgreSQL", "200, 500"],
        ["POST", "/api/auth/login | /register", "Autenticación JWT y registro seguro con bcrypt", "200, 201, 400, 401"],
        ["GET / POST", "/api/categorias", "Listado de categorías y creación (Admin)", "200, 201, 401, 403"],
        ["GET / POST", "/api/productos", "Consulta filtrada y creación de producto (Admin)", "200, 201, 400, 401, 403"],
        ["GET / PUT / DELETE", "/api/productos/:id", "Detalle, edición y eliminación de producto", "200, 400, 404"],
        ["GET / POST / PATCH", "/api/pedidos", "Creación transaccional, rastreo y cambio de estado", "200, 201, 400, 404"],
    ],
    [1.1, 1.9, 2.5, 1.3]
)

# ==================== 5. IMPLEMENTACIÓN EN LA NUBE ====================
add_h1("5. Propuesta e Implementación en la Nube (Free Tier)")
add_p("Se seleccionó Google Cloud Platform mediante Firebase Hosting (Plan Spark — 100 % gratuito) para publicar el Frontend en producción (https://ferrestore-web.web.app). Esta arquitectura ofrece certificado SSL/HTTPS automático, red CDN global, 10 GB de almacenamiento y 360 MB/día de transferencia sin riesgo de facturación.")
add_p("En seguridad y red se implementó Helmet para cabeceras HTTP seguras, políticas CORS controladas por variables de entorno (.env / CORS_ORIGIN), contraseñas hasheadas con bcrypt y autenticación sin estado con JWT.")
add_placeholder_box("[ESPACIO PARA CAPTURA CLOUD: Pegar aquí captura de la consola de Firebase Hosting mostrando el sitio activo]")

# ==================== 6. SERIE DE PRUEBAS DE VALIDACIÓN (QA) ====================
add_h1("6. Serie de Pruebas de Validación (QA)")
add_p("Se ejecutó una suite completa con 6 pruebas automatizadas en Jest + Supertest (6/6 aprobadas) y una colección de 10 peticiones HTTP en Postman con aserciones automáticas (archivo qa/FerreStore_Postman_Collection.json).")
add_table(
    ["ID", "Herramienta", "Escenario Validado", "Resultado Esperado", "Estado"],
    [
        ["QA-01", "Jest + Supertest", "GET /api/health y conexión PostgreSQL", "HTTP 200 y ok: true", "APROBADA"],
        ["QA-02", "Jest + Supertest", "GET /api/categorias y /api/productos", "HTTP 200 y catálogo completo", "APROBADA"],
        ["QA-03", "Jest + Supertest", "POST /api/productos sin token y rol cliente", "HTTP 401 y HTTP 403", "APROBADA"],
        ["QA-04", "Jest + Supertest", "POST /api/productos con precio negativo", "HTTP 400 controlado", "APROBADA"],
        ["QA-05", "Jest + Supertest", "Ciclo CRUD: POST 201 -> GET -> PUT -> DELETE -> 404", "Integridad completa", "APROBADA"],
        ["QA-06", "Jest + Supertest", "Pedido válido (201) y stock insuficiente (400)", "Transacción / Rollback", "APROBADA"],
        ["QA-07", "Postman Runner", "Colección de 10 peticiones con aserciones", "10/10 tests en verde", "APROBADA"],
    ],
    [0.65, 1.25, 2.35, 1.65, 0.9]
)
add_placeholder_box("[ESPACIO PARA CAPTURAS QA: Pegar aquí captura de 'npm test' (6/6 verdes) y captura de Postman Runner (10/10)]")

# ==================== 7. ENLACES DEL PROYECTO ====================
add_h1("7. Enlaces del Proyecto")
add_table(
    ["Recurso", "Enlace Verificado"],
    [
        ["Repositorio GitHub", "https://github.com/yeisonmarind-byte/ferrestore-aca-web"],
        ["Sitio Web Desplegado (Nube Free Tier)", "https://ferrestore-web.web.app"],
        ["Video Pitch de Sustentación (YouTube)", "[Pegar aquí URL de tu video en YouTube (Público o No listado)]"],
    ],
    [2.5, 4.3]
)

# ==================== 8. CONCLUSIONES Y LECCIONES APRENDIDAS ====================
add_h1("8. Conclusiones y Lecciones Aprendidas")
add_p("1. Desacoplar el Frontend (React + Tailwind) del Backend (Express + PostgreSQL) permitió validar contratos HTTP y seguridad JWT de forma independiente antes de desplegar.")
add_p("2. La capa gratuita de Google Cloud (Firebase Hosting) permitió publicar la plataforma globalmente con HTTPS y CDN a costo cero, implementando además un modo híbrido para garantizar disponibilidad permanente.")
add_p("3. Automatizar la calidad mediante Jest, Supertest y Postman aseguró el manejo correcto de códigos HTTP (200, 201, 400, 401, 403, 404) y la consistencia transaccional del inventario.")

d.save(OUT_DOCX)
print("Informe Word rediseñado:", OUT_DOCX)
