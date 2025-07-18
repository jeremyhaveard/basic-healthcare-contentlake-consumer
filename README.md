# 🏥 Healthcare Document Center

A modern, cloud-native healthcare document management system built with Next.js 15, TypeScript, and Azure services.

## 🚀 Quick Start

```bash
# Clone and setup
git clone <repository-url>
cd basic-healthcare-contentlake-consumer

# Install dependencies
npm install

# Run development server
npm run dev
```

## 📁 Project Structure

```
├── app/                    # Next.js 15 App Router
├── components/            # Reusable React components
├── terraform/            # Infrastructure as Code
│   ├── backend/          # Azure backend setup
│   └── azure/           # Main infrastructure
├── scripts/             # Management scripts
├── .github/workflows/   # CI/CD pipelines
└── docs/               # Documentation
```

## 🛠️ Technology Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **Backend**: Azure Static Web Apps, Azure Functions
- **Storage**: Azure Storage (Blob + Table)
- **Infrastructure**: Terraform with Azure provider
- **CI/CD**: GitHub Actions with optimized workflows
- **Testing**: Jest, React Testing Library

## ⚡ Performance Optimizations

This project includes several performance optimizations for CI/CD:

### 🚀 **Terraform Init Speed Improvements**

- **Plugin Caching**: 80-90% faster subsequent runs
- **Parallel Execution**: 10x parallelism for faster plans/applies
- **Optimized Init**: Skip unnecessary upgrades and prompts

**Before**: 2-5 minutes → **After**: 10-30 seconds (cached runs)

See [`docs/GITHUB_ACTIONS_OPTIMIZATION.md`](docs/GITHUB_ACTIONS_OPTIMIZATION.md) for details.

## 🏗️ Infrastructure Setup

### 1. Azure Backend Setup

```bash
# Automated setup
./scripts/setup-azure-backend.sh

# Manual setup (see terraform/README.md)
cd terraform/backend
terraform init && terraform apply
```

### 2. Main Infrastructure

```bash
# Deploy infrastructure
./scripts/terraform-manage.sh apply

# Or manually
cd terraform/azure
terraform init && terraform plan && terraform apply
```

### 3. Application Deployment

```bash
# Build and deploy
npm run build
# Deployment handled by GitHub Actions
```

## 🧪 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run type-check   # TypeScript type checking
```

### Quality Gates

- ✅ **TypeScript**: Strict type checking
- ✅ **ESLint**: Code quality and consistency
- ✅ **Prettier**: Code formatting
- ✅ **Jest**: Unit and integration tests
- ✅ **Coverage**: Minimum 5% test coverage (expanding)

## 🔒 Security Features

- **Azure RBAC**: Role-based access control
- **Managed Identity**: Secure Azure service authentication
- **Storage Encryption**: Data encrypted at rest and in transit
- **HTTPS Only**: Secure communication
- **Security Scanning**: Automated vulnerability detection

## 📊 Monitoring & Observability

- **Application Insights**: Performance monitoring
- **Azure Monitor**: Infrastructure monitoring
- **GitHub Actions**: CI/CD pipeline monitoring
- **Storage Analytics**: Usage and performance metrics

## 🚀 Deployment

### GitHub Actions Workflows

1. **Infrastructure**: [`infrastructure.yml`](.github/workflows/infrastructure.yml)
   - Terraform plan/apply
   - Security scanning
   - Performance optimized

2. **Application**: [`deploy.yml`](.github/workflows/deploy.yml)
   - Build and test
   - Deploy to Azure Static Web Apps
   - Quality gates

### Manual Deployment

```bash
# Validate project
./scripts/validate-project.sh

# Deploy infrastructure
./scripts/terraform-manage.sh apply

# Build application
npm run build

# Deploy via Azure CLI
az staticwebapp deploy --name <app-name> --source-location ./out
```

## 📚 Documentation

- [`BEST_PRACTICES.md`](BEST_PRACTICES.md) - Development best practices
- [`PROJECT_STATUS.md`](PROJECT_STATUS.md) - Current project status
- [`AZURE_BACKEND_MIGRATION.md`](AZURE_BACKEND_MIGRATION.md) - Migration guide
- [`terraform/README.md`](terraform/README.md) - Terraform setup guide
- [`docs/GITHUB_ACTIONS_OPTIMIZATION.md`](docs/GITHUB_ACTIONS_OPTIMIZATION.md) - CI/CD optimizations
- [`docs/TERRAFORM_INIT_TROUBLESHOOTING.md`](docs/TERRAFORM_INIT_TROUBLESHOOTING.md) - Troubleshooting guide

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env.local` and configure:

```bash
# Application Configuration
NEXT_PUBLIC_APP_NAME="Healthcare Document Center"
NEXT_PUBLIC_APP_ENV="development"

# Azure Configuration
AZURE_STORAGE_ACCOUNT_NAME="your-storage-account"
AZURE_STORAGE_CONTAINER_NAME="documents"
```

### GitHub Secrets

Required secrets for CI/CD:

```
AZURE_CLIENT_ID           # Azure AD App Client ID
AZURE_TENANT_ID           # Azure AD Tenant ID
AZURE_SUBSCRIPTION_ID     # Azure Subscription ID
TF_BACKEND_STORAGE_ACCOUNT # Terraform backend storage account
TF_BACKEND_CONTAINER_NAME  # Terraform backend container
TF_BACKEND_KEY             # Terraform state file key
TF_BACKEND_RESOURCE_GROUP  # Terraform backend resource group
```

## 🐛 Troubleshooting

### Common Issues

1. **Slow Terraform Init**: See [`TERRAFORM_PERFORMANCE_FIX.md`](TERRAFORM_PERFORMANCE_FIX.md)
2. **Build Failures**: Run `npm run type-check` and fix TypeScript errors
3. **Test Failures**: Run `npm run test:watch` for interactive debugging
4. **Azure Authentication**: Verify `az login` and subscription access

### Getting Help

1. Check the [troubleshooting guide](docs/TERRAFORM_INIT_TROUBLESHOOTING.md)
2. Run the validation script: `./scripts/validate-project.sh`
3. Review GitHub Actions logs for specific errors
4. Check Azure portal for resource status

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and add tests
4. Run quality checks: `npm run lint && npm run test`
5. Commit with conventional commits: `git commit -m "feat: add amazing feature"`
6. Push and create a Pull Request

## 📈 Performance Metrics

| Metric                  | Target  | Current   |
| ----------------------- | ------- | --------- |
| Build Time              | <2 min  | ~1.5 min  |
| Test Coverage           | >10%    | 8.24%     |
| Lighthouse Score        | >90     | TBD       |
| Terraform Init (cached) | <30 sec | 10-30 sec |

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Next.js 15](https://nextjs.org/)
- Infrastructure managed with [Terraform](https://terraform.io/)
- Deployed on [Azure](https://azure.microsoft.com/)
- CI/CD with [GitHub Actions](https://github.com/features/actions)
