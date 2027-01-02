"""Chỉ hỏi hạn mức và mẫu giọng có sẵn, không tốn credit."""
import json, os, urllib.request
from pathlib import Path
K = os.environ['ELEVENLABS_API_KEY']; Path('am').mkdir(exist_ok=True)
def g(p): return json.loads(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/' + p, headers={'xi-api-key': K}), timeout=60).read())
r = {}
try: s = g('user/subscription'); r['goi'] = {k: s.get(k) for k in ('tier', 'character_count', 'character_limit', 'next_character_count_reset_unix', 'can_extend_character_limit', 'allowed_to_extend_character_limit', 'max_credit_limit_extension')}
except Exception as e: r['goi_loi'] = str(e)[:200]
try: r['mau'] = [{k: m.get(k) for k in ('model_id', 'name', 'can_use_style', 'can_be_finetuned', 'maximum_text_length_per_request', 'model_rates', 'token_cost_factor')} for m in g('models') if 'v4' in m['model_id'] or 'v3' in m['model_id']]
except Exception as e: r['mau_loi'] = str(e)[:200]
Path('am/han-muc.json').write_text(json.dumps(r, ensure_ascii=False, indent=1))

