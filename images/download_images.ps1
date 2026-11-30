# Download placeholder images for product keywords using Picsum
$keywords = @(
    'tomato','carrot','broccoli','spinach','capsicum','cucumber',
    'apple','banana','strawberry','mango','orange','grapes',
    'croissant','sourdough','cupcake','cookies','cake','baguette',
    'honey','jam','spices','oliveoil','tea','almonds',
    'pottery','mug','teapot','vase','planter','plate',
    'buddha','bust','woodcarving','sculpture','statue','ganesha',
    'painting','watercolor','abstract','mandala','canvas','calligraphy',
    'basket','macrame','candle','embroidery','lantern','rug'
)
$dest = "C:\Users\draks\Downloads\Ecom\Ecom\public\images"
if (-not (Test-Path $dest)) { New-Item -ItemType Directory -Path $dest | Out-Null }
foreach ($kw in $keywords) {
    $file = Join-Path $dest "$kw.jpg"
    if (-not (Test-Path $file)) {
        $url = "https://picsum.photos/seed/$kw/640/480"
        Write-Host "Downloading $kw..."
        try {
            Invoke-WebRequest -Uri $url -OutFile $file -UseBasicParsing -ErrorAction Stop
        } catch {
            Write-Warning "Failed to download ${kw}: $_"
        }
    }
}
Write-Host "All placeholder images processed."
