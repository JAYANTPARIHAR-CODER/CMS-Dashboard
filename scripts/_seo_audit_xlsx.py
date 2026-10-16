import json
import openpyxl

wb = openpyxl.load_workbook(r"C:\Users\JAYANT\Downloads\OBRIVE_Country_Wise_SEO.xlsx", data_only=True)
out = {"sheets": []}
for name in wb.sheetnames:
    ws = wb[name]
    rows = []
    for i, row in enumerate(ws.iter_rows(values_only=True), start=1):
        vals = [("" if v is None else str(v)) for v in row]
        if any(v.strip() for v in vals):
            rows.append({"r": i, "c": vals})
        if len(rows) >= 40:
            break
    out["sheets"].append({
        "name": name,
        "max_row": ws.max_row,
        "max_col": ws.max_column,
        "sample": rows,
    })

with open(r"C:\Users\JAYANT\Desktop\ObriveGlobal\obrive\scripts\_seo_xlsx_summary.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)
print("wrote", len(out["sheets"]), "sheets")
