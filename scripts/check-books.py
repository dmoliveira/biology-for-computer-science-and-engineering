"""Check the exported editions using a separate PDF reader and QR decoder."""

import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import zxingcpp
from PIL import Image
from pypdf import PdfReader

source = json.loads(Path("src/workshops.json").read_text())
out = Path("public/output/pdf")
tmp = Path(".work/tmp/pdfs")
tmp.mkdir(exist_ok=True, parents=True)
for edition in ["investigations", "teaching-notes"]:
    path = out / ("lifestack-" + edition + ".pdf")
    reader = PdfReader(path, strict=True)
    assert len(reader.pages) == len(source) + 1
    assert len(reader.outline) == len(reader.pages)
    assert path.stat().st_size < 3_000_000
    assert len(reader.pages[0]["/Annots"]) >= len(source)
    credits = {ref.get_object().get("/A", {}).get("/URI") for ref in reader.pages[0]["/Annots"]}
    assert "https://doi.org/10.24432/C56C76" in credits
    assert "https://creativecommons.org/licenses/by/4.0/" in credits
    with TemporaryDirectory(dir=tmp) as directory:
        subprocess.run(
            [
                "pdftoppm",
                "-r",
                "144",
                "-png",
                str(path),
                str(Path(directory) / "sheet"),
            ],
            check=True,
        )
        for n, (key, activity) in enumerate(source.items(), 1):
            page = reader.pages[n]
            text = page.extract_text()
            assert activity["title"] in text, (edition, key)
            assert str(n).zfill(2) + f" of {len(source)}" in text
            assert "�" not in text and "\x00" not in text
            if edition == "investigations":
                assert (
                    "03    EXPLAIN WITH EVIDENCE" in text
                    and "A LIMIT WORTH DISCUSSING" not in text
                )
            else:
                assert "A LIMIT WORTH DISCUSSING" in text
            links = {
                str(ref.get_object().get("/A", {}).get("/URI", ""))
                for ref in page["/Annots"]
            }
            targets = [u for u in links if "#workshop/" in u]
            assert len(targets) == 1 and targets[0].endswith("#workshop/" + key)
            assert len([u for u in links if "#lab/" + key + "/workshop?run=" in u]) == 2
            assert any(u.endswith("#lesson/" + activity["lesson"]) for u in links)
            img = Path(directory) / f"sheet-{n + 1:02}.png"
            with Image.open(img) as view:
                codes = zxingcpp.read_barcodes(
                    view, formats=zxingcpp.BarcodeFormat.QRCode
                )
                assert [c.text for c in codes] == targets, (edition, key, codes)
    print(
        "PASS",
        edition,
        len(reader.pages),
        "pages,",
        len(source),
        "workshop codes, lesson targets and trial pairs",
    )
