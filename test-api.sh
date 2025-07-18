#!/bin/bash

# Test script for Azure API Management healthcare API
API_BASE_URL="https://healthcare-api-b98af810.azure-api.net/files"
API_KEY="c5617e8cf4bf463da206f636aa375822"

echo "🧪 Testing Healthcare API Management Gateway"
echo "================================================"
echo ""

# Create a test file
echo "Sample healthcare document content" > sample_document.txt

echo "📤 Testing file upload endpoint..."
echo "URL: ${API_BASE_URL}/upload"
echo "API Key: ${API_KEY:0:8}..."
echo ""

# Test the upload endpoint
response=$(curl -s -w "HTTPSTATUS:%{http_code}" \
  -X POST "${API_BASE_URL}/upload" \
  -H "Ocp-Apim-Subscription-Key: ${API_KEY}" \
  -F "file=@sample_document.txt" \
  -F "fileName=sample_document.txt")

# Extract HTTP status code and body
http_code=$(echo $response | tr -d '\n' | sed -e 's/.*HTTPSTATUS://')
body=$(echo $response | sed -E 's/HTTPSTATUS:[0-9]{3}$//')

echo "📊 Response:"
echo "Status: ${http_code}"
echo "Body: ${body}"
echo ""

if [ "$http_code" = "200" ]; then
  echo "✅ API call successful!"
else
  echo "❌ API call failed with status ${http_code}"
  echo "💡 This might be expected if the backend service isn't configured yet"
fi

echo ""
echo "🔗 API Management Gateway URL: https://healthcare-api-b98af810.azure-api.net"
echo "🔑 Subscription Key configured in application"

# Cleanup
rm sample_document.txt

echo ""
echo "✨ Test completed!"
