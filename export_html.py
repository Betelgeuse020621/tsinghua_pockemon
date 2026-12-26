"""把《漫步清华园》的本地资源打包成可独立打开的 HTML。仅需 Python 3.8+ 标准库。"""
from pathlib import Path
import re, base64, json

def bundle(root):
    dist = root / "dist"
    source = (dist / "index.html").read_text(encoding="utf-8")
    def encoded(p):
        return base64.b64encode(p.read_bytes()).decode("ascii")
    def script(m):
        path = dist / m[1]
        body = path.read_text(encoding="utf-8")
        if "</script" in body.lower():
            raise ValueError(f"{path.name} 含有未转义的脚本结束标签，请先转义。")
        return f'\n<script data-file="{path.name}">\n{body}\n</script>'
    def style(m):
        path = dist / m[1]
        return f'<style data-file="{path.name}">\n{path.read_text(encoding="utf-8")}\n</style>'
    source = re.sub(r'<script src="([\w.-]+\.js)"></script>', script, source)
    source = re.sub(r'<link rel="stylesheet" href="([\w.-]+\.css)">', style, source)
    cover = 'data:image/jpeg;base64,' + encoded(dist / "arrival.jpg")
    source = source.replace('url("arrival.jpg")', 'url("' + cover + '")')
    data = {p.stem:encoded(p) for p in sorted(dist.iterdir())
            if p.suffix in (".bin",".jpg") and p.name != "arrival.jpg"}
    data.update({"materials/"+p.stem:encoded(p) for p in sorted((dist/"materials").glob("*.jpg"))})
    if source.count("const ASSETS={}") != 1:
        raise ValueError("请保留入口页的 ASSETS 数据占位符。")
    source = source.replace("const ASSETS={}", "const ASSETS="+json.dumps(data, separators=(',',':'))+";")
    return source

if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    out = root / "qinghuayuan-offline.html"
    out.write_text(bundle(root), encoding="utf-8")
    print("已生成", out)
