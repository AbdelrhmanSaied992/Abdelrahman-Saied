"""Read-only external link reachability check; blocked responses need manual review."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError
import json
from check_metadata import check

def inspect(url):
    try:
        with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0 portfolio-link-check'},method='GET'),timeout=15) as response:
            return {'url':url,'status':response.status,'resolved':response.url}
    except HTTPError as error:
        return {'url':url,'status':error.code,'note':'Blocked or unavailable; not enough evidence to call this a broken link.' if error.code in (401,403,429,999) else str(error)}
    except Exception as error:
        return {'url':url,'status':None,'note':str(error)}

if __name__=='__main__':
    urls=check()
    with ThreadPoolExecutor(max_workers=4) as pool:
        results=list(pool.map(inspect,sorted(urls)))
    dest=Path(__file__).resolve().parents[1]/'reports/external-links.json'
    dest.write_text(json.dumps(results,indent=2),encoding='utf-8')
    for result in results: print(result['status'],result['url'])
