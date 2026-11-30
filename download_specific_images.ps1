# download_generic_images.ps1 – fetch placeholder images for every product keyword using picsum
# This restores the previous behaviour where each product gets a deterministic random image.

$Keywords = @(
    "tomato","carrot","broccoli","spinach","capsicum","cucumber",
    "apple","banana","strawberry","mango","orange","grapes",
    "croissant","sourdough","cupcake","cookies","cake","baguette",
    "honey","jam","spices","oliveoil","tea","almonds",
    "pottery","mug","vase","planter","plates",
    "buddha","bust","carved","abstract_sculpture","bronze","ganesha",
    "painting","watercolour","abstract_art","mandala","gallery","calligraphy",
    "basket","macrame","candle","cushion","lantern","rug"
)

$ImageDir = "public/images"
if (-not (Test-Path $ImageDir)) { New-Item -ItemType Directory -Path $ImageDir | Out-Null }

foreach ($kw in $Keywords) {
    $url = "https://picsum.photos/seed/${kw}/640/480"
    $outfile = Join-Path $ImageDir "$kw.jpg"
    Write-Host "Downloading image for $kw..."
    try {
        Invoke-WebRequest -Uri $url -OutFile $outfile -Headers @{'User-Agent'='Mozilla/5.0'} -UseBasicParsing -ErrorAction Stop
        Write-Host "Saved to $outfile"
    } catch {
        Write-Warning "Failed to download $kw: $_"
    }
}

Write-Host "All done. Images are stored in $ImageDir"
