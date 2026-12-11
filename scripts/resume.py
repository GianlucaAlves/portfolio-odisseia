"""Builds public/resume.pdf: one A4 page, same layout as the original ReportLab résumé.

    python scripts/resume.py                          # public copy, no phone number
    python scripts/resume.py --phone "(12) ..." -o X  # private copy for applications

Needs reportlab (pip install --user reportlab==4.2.5). Facts mirror src/content/data.ts.
"""
import argparse
from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen.canvas import Canvas

INK, INK2, MUTED, ACCENT, RULE = "#1A202C", "#4A5568", "#718096", "#2B6CB0", "#CBD5E0"
REG, BOLD, ITAL = "Helvetica", "Helvetica-Bold", "Helvetica-Oblique"
W, H = A4
X0, X1 = 42.52, 552.76  # header / entry titles
L, R = 48.52, 546.76  # sections, rules, bullets
PORTFOLIO = "https://gianlucaalves.github.io/portfolio-odisseia/"

SUMMARY = (
    "Software Development Intern at Ericsson since May 2026, working on the manufacturing systems that record every "
    "production step of the factory. Technology student at Fatec Jacareí with fullstack projects in React, Node.js "
    "and .NET, from REST APIs and authentication to testing, CI and Docker. I use AI agents with my own MCP tooling, "
    "and I keep the decisions and the review with me."
)

SKILLS = [
    ("Frontend", "React · Next.js · Angular · TypeScript · RxJS · Tailwind CSS · HTML · CSS"),
    ("Backend", "C# / .NET · ASP.NET Core · Node.js · Express · NestJS · REST APIs · JWT authentication"),
    ("Database", "SQL Server · PostgreSQL · Entity Framework Core · Prisma · TypeORM"),
    ("Tools", "Git · Docker · Azure DevOps · SonarQube · Vitest · Python · Scrum"),
    ("AI", "MCP servers · specialized agents for implementation, review and testing"),
]

EXPERIENCE = {
    "title": "Ericsson — Software Development Intern",
    "when": "May 2026 – Present",
    "meta": "C# / .NET · ASP.NET Core · EF Core · SQL Server · Angular · RxJS · Azure DevOps",
    "bullets": [
        "Work on the factory systems that record assembly, inspection, repair and production orders, connected to a "
        "global Ericsson traceability product.",
        "Led the migration of the integrations of 8 microservices off a legacy product's database to API calls, one "
        "service at a time, and published new versions of the shared communication library.",
        "Shipped features and fixes across 12 repositories in the factory product and the global product; the "
        "international team reviewed and accepted the changes.",
        "Set up test projects with about 720 automated checks (project total), including integration tests against "
        "the real APIs that found gaps the mocks were hiding.",
        "Defined a single error-code standard across 8 backend services and the Angular translation layer, so "
        "operators see clear messages in their own language.",
        "Delivered end-to-end features: rules configurable at runtime, approval flows with auditable history, "
        "translated screens and server-side pagination.",
        "Built MCP servers to investigate manufacturing and traceability data, with agents specialized in "
        "implementing, reviewing, building and testing.",
    ],
}

PROJECTS = [
    {
        "title": "GreenER — Environmental Impact Platform",
        "meta": "Academic · Product Owner · React · NestJS · PostgreSQL · Azure",
        "bullets": [
            "Product Owner in a team of five; top contributor to the repository. Measures the energy and CO2e emissions "
            "of applications, with dashboard, ranking, comparison and regional simulation.",
            "CI with 542 frontend tests, 705 backend tests and 3 integrated flows behind a SonarQube Cloud gate; "
            "NestJS modules, TypeORM and versioned migrations.",
        ],
    },
    {
        "title": "FatecBot — Academic Secretariat Chatbot",
        "meta": "Academic · Team · React · Express · Prisma · PostgreSQL · Docker",
        "bullets": [
            "Team project: self-service chatbot for Fatec Jacareí where every answer shows its official source, with "
            "Admin and Secretariat panels, JWT role-based access and question routing with attachments.",
        ],
    },
    {
        "title": "MedSystem — Medical Scheduling",
        "meta": "Personal · React · TypeScript · Node.js · Express · PostgreSQL",
        "bullets": [
            "Fullstack scheduling system built solo: bcrypt and JWT login with ADMIN/USER roles, booking-clash "
            "detection with PostgreSQL OVERLAPS and plain SQL with no ORM.",
        ],
    },
]


class Page:
    def __init__(self, c: Canvas):
        self.c, self.y = c, 0.0

    def text(self, x, y, s, font=REG, size=9, color=INK, right=False):
        c = self.c
        c.setFont(font, size)
        c.setFillColor(color)
        (c.drawRightString if right else c.drawString)(x, y, s)
        return c.stringWidth(s, font, size)

    def rule(self, gap_before=7, gap_after=19):
        self.y -= gap_before
        self.c.setStrokeColor(RULE)
        self.c.setLineWidth(0.5)
        self.c.line(L, self.y, R, self.y)
        self.y -= gap_after

    def section(self, name):
        self.text(L, self.y, name, BOLD, 9, ACCENT)
        self.y -= 17

    def para(self, s, x=L, width=R - L, size=9, lead=13, color=INK):
        for line in simpleSplit(s, REG, size, width):
            self.text(x, self.y, line, REG, size, color)
            self.y -= lead

    def bullet(self, s):
        lines = simpleSplit(s, REG, 9, R - L - 22)
        indent = self.c.stringWidth("• ", REG, 9)
        for i, line in enumerate(lines):
            self.text(L + 12 + (0 if i == 0 else indent), self.y, ("• " + line) if i == 0 else line, REG, 9, INK)
            self.y -= 12.4
        self.y -= 1.2

    def entry(self, title, meta, when=""):
        self.text(X0, self.y, title, BOLD, 9.5, INK)
        if when:
            self.text(R + 6, self.y, when, REG, 9, INK2, right=True)
        else:
            self.text(X0 + 255.12, self.y, meta, ITAL, 8.5, MUTED)
        self.y -= 13
        if when and meta:
            self.text(L, self.y, meta, ITAL, 8.5, MUTED)
            self.y -= 13


def build(out: Path, phone: str):
    c = Canvas(str(out), pagesize=A4)
    c.setTitle("Gianluca Lourenço Alves — Résumé")
    c.setAuthor("Gianluca Lourenço Alves")
    c.setSubject("Software developer résumé")
    p = Page(c)

    # header: name and title on the left, contacts right-aligned
    p.text(X0, 771.4, "Gianluca Lourenço Alves", BOLD, 22, INK)
    p.text(X0, 753.4, "Fullstack Developer", REG, 10, INK2)
    loc = "Jacareí, SP — Brazil" + (f" · {phone}" if phone else "")
    rows = [
        (loc, None),
        ("alves.gian@ymail.com", "mailto:alves.gian@ymail.com"),
        ("linkedin.com/in/gianluca-alves", "https://linkedin.com/in/gianluca-alves"),
    ]
    y = 784.4
    for s, href in rows:
        w = p.text(X1, y, s, REG, 9, ACCENT, right=True)
        if href:
            c.linkURL(href, (X1 - w, y - 2, X1, y + 8), relative=0)
        y -= 14
    gh, sep, pf = "github.com/GianlucaAlves", " · ", "Portfolio"
    total = p.text(X1, y, gh + sep + pf, REG, 9, ACCENT, right=True)
    wg, wp = c.stringWidth(gh, REG, 9), c.stringWidth(pf, REG, 9)
    c.linkURL("https://github.com/GianlucaAlves", (X1 - total, y - 2, X1 - total + wg, y + 8), relative=0)
    c.linkURL(PORTFOLIO, (X1 - wp, y - 2, X1, y + 8), relative=0)

    p.y = 732.9
    p.rule(0, 19)
    p.section("SUMMARY")
    p.para(SUMMARY)
    p.rule(-4, 19)

    p.section("TECHNICAL SKILLS")
    for k, v in SKILLS:
        p.text(L + 1.1, p.y, k, BOLD, 9, INK)
        p.text(L + 57.8, p.y, v, REG, 9, INK)
        p.y -= 13.4
    p.rule(-2, 19)

    p.section("EXPERIENCE")
    p.entry(EXPERIENCE["title"], EXPERIENCE["meta"], EXPERIENCE["when"])
    for b in EXPERIENCE["bullets"]:
        p.bullet(b)
    p.rule(-2, 19)

    p.section("PROJECTS")
    for pr in PROJECTS:
        p.entry(pr["title"], pr["meta"])
        for b in pr["bullets"]:
            p.bullet(b)
        p.y -= 3
    p.rule(-5, 19)

    p.section("EDUCATION")
    p.entry("Fatec Jacareí", "", "Aug 2025 – Jul 2028")
    p.text(L, p.y, "Associate Degree in Multiplatform Software Development", REG, 9, INK2)
    p.y -= 13

    if p.y < 36:
        raise SystemExit(f"overflow: content ends at y={p.y:.1f}, below the bottom margin")
    c.showPage()
    c.save()
    print(f"{out} ok, content ends at y={p.y:.1f} (bottom margin 36)")


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("-o", "--out", default=str(Path(__file__).resolve().parent.parent / "public" / "resume.pdf"))
    a.add_argument("--phone", default="")
    args = a.parse_args()
    build(Path(args.out), args.phone)
