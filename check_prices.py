import json

with open('public/data/mobiles.js', encoding='utf-8') as f:
    content = f.read()

content = content.replace('const MOBILES = ', '').rstrip().rstrip(';')
data = json.loads(content)
prices = [d['price'] for d in data]

print('Total devices:', len(data))
print('Price=0 count:', sum(1 for p in prices if p == 0))
print('Price<1000:', sum(1 for p in prices if p < 1000))
print('Min price:', min(prices))
print('Max price:', max(prices))
print('Under 15k:', sum(1 for p in prices if p <= 15000))
print('Under 25k:', sum(1 for p in prices if p <= 25000))
print('Under 50k:', sum(1 for p in prices if p <= 50000))

print('\nSample cheap devices (<=15k):')
cheap = sorted([d for d in data if d['price'] <= 15000], key=lambda x: x['price'])[:8]
for d in cheap:
    print(f"  {d['name']} - Rs.{d['price']}")

print('\nSample mid devices (15k-30k):')
mid = sorted([d for d in data if 15000 < d['price'] <= 30000], key=lambda x: x['price'])[:5]
for d in mid:
    print(f"  {d['name']} - Rs.{d['price']}")
