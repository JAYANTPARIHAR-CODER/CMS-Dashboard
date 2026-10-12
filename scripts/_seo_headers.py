import json
import openpyxl

wb = openpyxl.load_workbook(r"C:\Users\JAYANT\Downloads\OBRIVE_Country_Wise_SEO.xlsx", data_only=True)

# Headers from AU sheet
ws = wb["AU - Australia"]
headers = [c.value for c in next(ws.iter_rows(min_row=1, max_row=1))]
print("COL COUNT", len(headers))
for i, h in enumerate(headers):
    print(f"{i}\t{h}")

print("\n--- SAMPLE URLS AU ---")
urls = []
for row in ws.iter_rows(min_row=2, values_only=True):
    if row[0]:
        urls.append(str(row[0]))
print("count", len(urls))
for u in urls[:25]:
    print(u)
print("...")
for u in urls[-8:]:
    print(u)

print("\n--- INDIA URLS ---")
ws_in = wb["IN - India"]
in_urls = [str(r[0]) for r in ws_in.iter_rows(min_row=2, values_only=True) if r[0]]
print("count", len(in_urls))
for u in in_urls:
    print(u)

print("\n--- US URLS ---")
ws_us = wb["US - United States"]
us_urls = [str(r[0]) for r in ws_us.iter_rows(min_row=2, values_only=True) if r[0]]
print("count", len(us_urls))
for u in us_urls:
    print(u)

print("\n--- SHEET NAMES ---")
for s in wb.sheetnames:
    print(s, wb[s].max_row)
