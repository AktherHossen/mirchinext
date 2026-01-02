# Automated Supabase Edge Function Deployment Script
# This script will deploy the create-payment-intent Edge Function

Write-Host "🚀 Starting Edge Function Deployment..." -ForegroundColor Cyan
Write-Host ""

# Check if Supabase CLI is installed
Write-Host "📋 Checking Supabase CLI..." -ForegroundColor Yellow
$supabaseVersion = supabase --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Supabase CLI not found. Please install it first:" -ForegroundColor Red
    Write-Host "   npm install -g supabase" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ Supabase CLI found: $supabaseVersion" -ForegroundColor Green
Write-Host ""

# Check if logged in
Write-Host "🔐 Checking authentication..." -ForegroundColor Yellow
$projects = supabase projects list 2>&1
if ($LASTEXITCODE -ne 0 -or $projects -match "not authenticated") {
    Write-Host "⚠️  Not logged in. Please login first:" -ForegroundColor Yellow
    Write-Host "   supabase login" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "This will open a browser for authentication." -ForegroundColor Gray
    exit 1
}
Write-Host "✅ Authenticated" -ForegroundColor Green
Write-Host ""

# List available projects
Write-Host "📦 Available projects:" -ForegroundColor Yellow
supabase projects list
Write-Host ""

# Try to link to the first available project or use project ref from env
$projectRef = $env:SUPABASE_PROJECT_REF
if (-not $projectRef) {
    Write-Host "💡 Tip: Set SUPABASE_PROJECT_REF environment variable to skip this step" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Please enter your Supabase project reference ID:" -ForegroundColor Yellow
    Write-Host "   (You can find it in your Supabase URL: https://app.supabase.com/project/YOUR_PROJECT_REF)" -ForegroundColor Gray
    $projectRef = Read-Host "Project Ref"
}

if ($projectRef) {
    Write-Host "🔗 Linking to project: $projectRef" -ForegroundColor Yellow
    supabase link --project-ref $projectRef
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Project linked successfully" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Could not link project. You may need to link manually:" -ForegroundColor Yellow
        Write-Host "   supabase link --project-ref $projectRef" -ForegroundColor Cyan
    }
    Write-Host ""
}

# Set the Stripe secret key
Write-Host "🔑 Setting Stripe secret key..." -ForegroundColor Yellow
$stripeSecret = "sk_test_51Sgus6AZXcNy9MQLAo65wl6WLzspY2KivBaKIzB2Hk5eNZ9KZZDYli4EOOCNaF2mJrAAcK7Dd2VkEIxrlBtB8pmj00FgzhMxUp"
supabase secrets set STRIPE_SECRET_KEY=$stripeSecret
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Stripe secret key set successfully" -ForegroundColor Green
} else {
    Write-Host "⚠️  Could not set secret. You may need to set it manually in Dashboard:" -ForegroundColor Yellow
    Write-Host "   Settings → Edge Functions → Secrets → Add: STRIPE_SECRET_KEY" -ForegroundColor Cyan
}
Write-Host ""

# Deploy the function
Write-Host "📤 Deploying Edge Function: create-payment-intent..." -ForegroundColor Yellow
supabase functions deploy create-payment-intent
if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Edge Function deployed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 Deployment Complete!" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Verify in Supabase Dashboard → Edge Functions" -ForegroundColor White
    Write-Host "2. Test the function using 'Invoke function' button" -ForegroundColor White
    Write-Host "3. Test in your app checkout page" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "❌ Deployment failed. Please check the error above." -ForegroundColor Red
    Write-Host ""
    Write-Host "Alternative: Deploy manually via Dashboard:" -ForegroundColor Yellow
    Write-Host "1. Go to https://app.supabase.com" -ForegroundColor White
    Write-Host "2. Edge Functions → Create new function" -ForegroundColor White
    Write-Host "3. Name: create-payment-intent" -ForegroundColor White
    Write-Host "4. Copy code from: supabase/functions/create-payment-intent/index.ts" -ForegroundColor White
    Write-Host "5. Deploy" -ForegroundColor White
}

