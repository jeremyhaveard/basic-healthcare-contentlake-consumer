#!/bin/bash

# Comprehensive validation script for Healthcare Document Center
# This script validates the entire project setup including Azure backend

set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Header
echo -e "${GREEN}🏥 Healthcare Document Center - Project Validation${NC}"
echo "=============================================="
echo ""

# Track validation results
VALIDATION_ERRORS=0
VALIDATION_WARNINGS=0

# Function to track errors
track_error() {
    ((VALIDATION_ERRORS++))
    print_error "$1"
}

# Function to track warnings
track_warning() {
    ((VALIDATION_WARNINGS++))
    print_warning "$1"
}

# 1. Check Node.js and npm
print_status "🟡 Checking Node.js environment..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    print_success "Node.js installed: $NODE_VERSION"

    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        print_success "npm installed: $NPM_VERSION"
    else
        track_error "npm is not installed"
    fi
else
    track_error "Node.js is not installed"
fi

# 2. Check Azure CLI
print_status "🟡 Checking Azure CLI..."
if command -v az &> /dev/null; then
    AZ_VERSION=$(az --version | head -n1)
    print_success "Azure CLI installed: $AZ_VERSION"

    # Check if logged in
    if az account show &> /dev/null; then
        SUBSCRIPTION=$(az account show --query name -o tsv)
        print_success "Logged in to Azure subscription: $SUBSCRIPTION"
    else
        track_warning "Not logged in to Azure (run: az login)"
    fi
else
    track_warning "Azure CLI is not installed (required for deployment)"
fi

# 3. Check Terraform
print_status "🟡 Checking Terraform..."
if command -v terraform &> /dev/null; then
    TF_VERSION=$(terraform --version | head -n1)
    print_success "Terraform installed: $TF_VERSION"
else
    track_warning "Terraform is not installed (required for infrastructure)"
fi

# 4. Validate package.json and dependencies
print_status "🟡 Validating package.json..."
if [ -f "package.json" ]; then
    print_success "package.json exists"

    # Check if node_modules exists
    if [ -d "node_modules" ]; then
        print_success "Dependencies installed"
    else
        track_warning "Dependencies not installed (run: npm install)"
    fi
else
    track_error "package.json not found"
fi

# 5. Validate TypeScript configuration
print_status "🟡 Validating TypeScript configuration..."
if [ -f "tsconfig.json" ]; then
    print_success "tsconfig.json exists"

    # Run type check if possible
    if [ -d "node_modules" ] && command -v npm &> /dev/null; then
        print_status "Running TypeScript type check..."
        if npm run type-check &> /dev/null; then
            print_success "TypeScript compilation successful"
        else
            track_error "TypeScript compilation failed"
        fi
    fi
else
    track_error "tsconfig.json not found"
fi

# 6. Validate ESLint configuration
print_status "🟡 Validating ESLint configuration..."
if [ -f ".eslintrc.json" ]; then
    print_success ".eslintrc.json exists"

    # Check for conflicting config files
    if [ -f "eslint.config.mjs" ]; then
        track_warning "eslint.config.mjs found - may conflict with .eslintrc.json"
    fi

    # Run ESLint if possible
    if [ -d "node_modules" ] && command -v npm &> /dev/null; then
        print_status "Running ESLint..."
        if npm run lint &> /dev/null; then
            print_success "ESLint validation passed"
        else
            track_warning "ESLint found issues (run: npm run lint for details)"
        fi
    fi
else
    track_error "ESLint configuration not found"
fi

# 7. Validate Prettier configuration
print_status "🟡 Validating Prettier configuration..."
if [ -f ".prettierrc" ]; then
    print_success ".prettierrc exists"

    # Check formatting if possible
    if [ -d "node_modules" ] && command -v npm &> /dev/null; then
        print_status "Checking code formatting..."
        if npm run format:check &> /dev/null; then
            print_success "Code formatting is consistent"
        else
            track_warning "Code formatting issues found (run: npm run format)"
        fi
    fi
else
    track_warning "Prettier configuration not found"
fi

# 8. Validate Jest configuration
print_status "🟡 Validating Jest configuration..."
if [ -f "jest.config.js" ] && [ -f "jest.setup.js" ]; then
    print_success "Jest configuration exists"

    # Run tests if possible
    if [ -d "node_modules" ] && command -v npm &> /dev/null; then
        print_status "Running tests..."
        if npm test -- --passWithNoTests --watchAll=false &> /dev/null; then
            print_success "Tests passed"
        else
            track_warning "Tests failed or have issues"
        fi
    fi
else
    track_warning "Jest configuration incomplete"
fi

# 9. Validate Terraform structure
print_status "🟡 Validating Terraform structure..."
if [ -d "terraform" ]; then
    print_success "terraform/ directory exists"

    # Check backend configuration
    if [ -d "terraform/backend" ]; then
        print_success "terraform/backend/ directory exists"

        if [ -f "terraform/backend/main.tf" ] && [ -f "terraform/backend/variables.tf" ]; then
            print_success "Backend Terraform files exist"
        else
            track_error "Backend Terraform files missing"
        fi
    else
        track_error "terraform/backend/ directory missing"
    fi

    # Check main configuration
    if [ -d "terraform/azure" ]; then
        print_success "terraform/azure/ directory exists"

        if [ -f "terraform/azure/main.tf" ] && [ -f "terraform/azure/variables.tf" ]; then
            print_success "Main Terraform files exist"
        else
            track_error "Main Terraform files missing"
        fi
    else
        track_error "terraform/azure/ directory missing"
    fi

    # Validate Terraform syntax if terraform is available
    if command -v terraform &> /dev/null; then
        print_status "Validating Terraform syntax..."

        # Check backend (skip validation if not initialized)
        if cd terraform/backend &> /dev/null; then
            if [ -d ".terraform" ]; then
                if terraform validate &> /dev/null; then
                    print_success "Backend Terraform syntax valid"
                else
                    track_error "Backend Terraform syntax invalid"
                fi
            else
                print_status "Backend Terraform not initialized (run: terraform init)"
            fi
            cd - &> /dev/null
        fi

        # Check main (skip validation if not initialized)
        if cd terraform/azure &> /dev/null; then
            if [ -d ".terraform" ]; then
                if terraform validate &> /dev/null; then
                    print_success "Main Terraform syntax valid"
                else
                    track_error "Main Terraform syntax invalid"
                fi
            else
                print_status "Main Terraform not initialized (run: terraform init)"
            fi
            cd - &> /dev/null
        fi
    fi
else
    track_error "terraform/ directory missing"
fi

# 10. Validate scripts
print_status "🟡 Validating management scripts..."
if [ -d "scripts" ]; then
    print_success "scripts/ directory exists"

    REQUIRED_SCRIPTS=(
        "setup-azure-backend.sh"
        "setup-azure-backend.ps1"
        "terraform-manage.sh"
    )

    for script in "${REQUIRED_SCRIPTS[@]}"; do
        if [ -f "scripts/$script" ]; then
            if [ -x "scripts/$script" ]; then
                print_success "scripts/$script exists and is executable"
            else
                track_warning "scripts/$script exists but is not executable"
            fi
        else
            track_error "scripts/$script missing"
        fi
    done
else
    track_error "scripts/ directory missing"
fi

# 11. Validate GitHub Actions workflows
print_status "🟡 Validating GitHub Actions workflows..."
if [ -d ".github/workflows" ]; then
    print_success ".github/workflows/ directory exists"

    if [ -f ".github/workflows/infrastructure.yml" ]; then
        print_success "Infrastructure workflow exists"

        # Check for performance optimizations
        if grep -q "actions/cache@v3" ".github/workflows/infrastructure.yml" && \
           grep -q "plugin_cache_dir" ".github/workflows/infrastructure.yml" && \
           grep -q "parallelism=10" ".github/workflows/infrastructure.yml"; then
            print_success "Terraform performance optimizations detected"
        else
            track_warning "Terraform performance optimizations missing (see docs/GITHUB_ACTIONS_OPTIMIZATION.md)"
        fi
    else
        track_warning "Infrastructure workflow missing"
    fi

    if [ -f ".github/workflows/deploy.yml" ]; then
        print_success "Deployment workflow exists"
    else
        track_warning "Deployment workflow missing"
    fi
else
    track_warning ".github/workflows/ directory missing"
fi

# 12. Validate environment configuration
print_status "🟡 Validating environment configuration..."
if [ -f ".env.example" ]; then
    print_success ".env.example exists"

    # Check for .env.local (should not be committed)
    if [ -f ".env.local" ]; then
        track_warning ".env.local exists (ensure it's in .gitignore)"
    fi
else
    track_warning ".env.example missing"
fi

# 13. Check build capability
print_status "🟡 Testing build capability..."
if [ -d "node_modules" ] && command -v npm &> /dev/null; then
    print_status "Running production build test..."
    if npm run build &> /dev/null; then
        print_success "Production build successful"

        # Check if output directory exists
        if [ -d "out" ]; then
            print_success "Static export generated in out/ directory"
        else
            track_warning "Static export directory not found"
        fi
    else
        track_error "Production build failed"
    fi
else
    track_warning "Cannot test build (dependencies not installed)"
fi

# 14. Validate documentation
print_status "🟡 Validating documentation..."
REQUIRED_DOCS=(
    "README.md"
    "BEST_PRACTICES.md"
    "PROJECT_STATUS.md"
    "AZURE_BACKEND_MIGRATION.md"
    "terraform/README.md"
    "docs/GITHUB_ACTIONS_OPTIMIZATION.md"
)

for doc in "${REQUIRED_DOCS[@]}"; do
    if [ -f "$doc" ]; then
        print_success "$doc exists"
    else
        track_warning "$doc missing"
    fi
done

# Summary
echo ""
echo "=============================================="
echo -e "${BLUE}📊 VALIDATION SUMMARY${NC}"
echo "=============================================="

if [ $VALIDATION_ERRORS -eq 0 ] && [ $VALIDATION_WARNINGS -eq 0 ]; then
    print_success "🎉 Perfect! No errors or warnings found."
    echo ""
    echo -e "${GREEN}✅ Your Healthcare Document Center is ready for production!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. 🚀 Set up Azure backend: ./scripts/setup-azure-backend.sh"
    echo "2. 🏗️  Deploy infrastructure: ./scripts/terraform-manage.sh apply"
    echo "3. 📦 Deploy application via GitHub Actions"
    echo "4. 🧪 Run integration tests"
elif [ $VALIDATION_ERRORS -eq 0 ]; then
    print_success "✅ No critical errors found!"
    print_warning "⚠️  Found $VALIDATION_WARNINGS warning(s) to address."
    echo ""
    echo -e "${YELLOW}Your project is functional but could be improved.${NC}"
    echo "Consider addressing the warnings above."
else
    print_error "❌ Found $VALIDATION_ERRORS error(s) that need to be fixed."
    if [ $VALIDATION_WARNINGS -gt 0 ]; then
        print_warning "⚠️  Also found $VALIDATION_WARNINGS warning(s)."
    fi
    echo ""
    echo -e "${RED}Please fix the errors above before proceeding.${NC}"
fi

echo ""
echo "=============================================="
echo -e "${BLUE}For help with any issues, check:${NC}"
echo "• 📖 Project documentation in BEST_PRACTICES.md"
echo "• 🔧 Terraform guide in terraform/README.md"
echo "• 🚀 Azure setup in AZURE_BACKEND_MIGRATION.md"
echo "=============================================="

# Exit with appropriate code
if [ $VALIDATION_ERRORS -gt 0 ]; then
    exit 1
else
    exit 0
fi
