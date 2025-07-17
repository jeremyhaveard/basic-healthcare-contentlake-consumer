# Healthcare Document Center

A modern web application built with React, Next.js, and Tailwind CSS for searching and uploading healthcare documents. This application is deployed to Azure Static Web Apps through an automated CI/CD pipeline with Terraform infrastructure as code.

## ✨ Features

- **Document Search**: Advanced search with filters for document type and date range
- **Dual Upload Methods**: Support for Azure Blob Storage and REST API uploads
- **Azure Deployment**: Deployed to Azure Static Web Apps
- **Infrastructure as Code**: Azure resources managed with Terraform
- **Type Safety**: Full TypeScript implementation with strict type checking
- **Component Architecture**: Modular, reusable components
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support

## 🛠 Tech Stack

- **Frontend**: React 18 with Next.js 15 (App Router, Static Export)
- **Language**: TypeScript with strict type checking
- **Styling**: Tailwind CSS with custom utility classes
- **Hosting**: Azure Static Web Apps with Terraform
- **CI/CD**: GitHub Actions for automated deployment
- **Build Tools**: Next.js with Turbopack for fast development
- **Code Quality**: ESLint with Next.js and TypeScript rules

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles and Tailwind imports
│   ├── layout.tsx         # Root layout with metadata and fonts
│   └── page.tsx           # Main application page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   │   ├── Button.tsx    # Customizable button component
│   │   ├── Input.tsx     # Form input with validation
│   │   └── Select.tsx    # Dropdown select component
│   ├── upload/           # Upload-specific components
│   │   ├── ApiUpload.tsx           # API upload interface
│   │   ├── AzureUpload.tsx         # Azure Blob Storage upload
│   │   ├── DocumentMetadataForm.tsx # Document information form
│   │   ├── UploadStatus.tsx        # Upload progress tracking
│   │   └── UploadTabs.tsx          # Upload method selection
│   ├── ErrorBoundary.tsx # Error boundary for graceful error handling
│   ├── SearchResults.tsx # Search results display and pagination
│   ├── SearchSection.tsx # Search interface with filters
│   └── UploadSection.tsx # Main upload interface
├── hooks/                # Custom React hooks
│   ├── useSearch.ts      # Search functionality and state management
│   └── useUpload.ts      # Upload operations and progress tracking
├── lib/                  # Utility functions
│   └── utils.ts          # Helper functions (cn, formatters, etc.)
├── types/                # TypeScript type definitions
│   └── document.ts       # Document-related type definitions
└── constants/            # Application constants
    └── document-types.ts # Document type definitions and mappings
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, or pnpm
- Azure account with subscription

### Local Development

```bash
# Clone the repository
git clone <repository-url>
cd basic-healthcare-contentlake-consumer

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Deployment

This project is deployed to Azure Static Web Apps with infrastructure managed by Terraform:

- **Complete Infrastructure as Code**: All Azure resources defined in Terraform
- **Automated CI/CD Pipeline**: Deployment handled by GitHub Actions
- **Managed Platform**: Azure Static Web Apps provides built-in CDN, SSL, and custom domains

For deployment details, see [Azure Static Web Apps Guide](./docs/AZURE_STATIC_WEB_APPS_GUIDE.md).

## 🧩 Key Components

### SearchSection
- Advanced search with real-time filtering
- Document type and date range filters
- Recent search history
- Keyboard navigation support

### UploadSection
- Tabbed interface for Azure Blob Storage vs API upload
- Drag-and-drop file upload with visual feedback
- File type validation and size limits
- Progress tracking and status updates

### Custom Hooks
- `useSearch`: Manages search state, filters, and API calls
- `useUpload`: Handles file uploads, progress, and error states

### UI Components
- Fully typed with TypeScript
- Consistent styling with Tailwind CSS
- Accessibility features built-in
- Error handling and validation

## 🔧 Development Best Practices Implemented

### Code Organization
- ✅ Modular component architecture
- ✅ Custom hooks for business logic separation
- ✅ TypeScript with strict type checking
- ✅ Consistent file naming conventions
- ✅ Logical folder structure

### React Best Practices
- ✅ Functional components with hooks
- ✅ Proper state management patterns
- ✅ Error boundaries for graceful error handling
- ✅ Memoization where appropriate
- ✅ Accessibility considerations

### Next.js Best Practices
- ✅ App Router for modern routing
- ✅ Server and client components separation
- ✅ Proper metadata and SEO optimization
- ✅ Performance optimizations
- ✅ Type-safe environment configuration

### Code Quality
- ✅ ESLint configuration with TypeScript rules
- ✅ Consistent code formatting
- ✅ Comprehensive error handling
- ✅ Type safety throughout the application
- ✅ Reusable utility functions

## 🎯 Performance Optimizations

- **Bundle Optimization**: Tree shaking and code splitting
- **Image Optimization**: Next.js Image component for optimal loading
- **Font Optimization**: Google Fonts with display swap
- **CSS Optimization**: Tailwind CSS purging for minimal bundle size
- **Client-Side Routing**: Next.js App Router for fast navigation

## 🔒 Security Considerations

- **Type Safety**: Comprehensive TypeScript coverage
- **Input Validation**: Client-side validation with error handling
- **Error Boundaries**: Graceful error handling without exposing internals
- **Secure Headers**: Next.js default security headers
- **Environment Variables**: Proper configuration management

## 🎨 Design System

The application follows a consistent design system:
- **Colors**: Blue for primary actions, Green for upload functions
- **Typography**: System fonts with proper hierarchy
- **Spacing**: Consistent spacing scale using Tailwind
- **Components**: Reusable UI components with variants
- **Accessibility**: WCAG 2.1 AA compliance considerations

## 📱 Responsive Design

- Mobile-first approach with Tailwind CSS
- Responsive grid layouts for all screen sizes
- Touch-friendly interface elements
- Optimized for both desktop and mobile workflows

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## 🚀 Deployment with GitHub Actions

This project is configured for automated deployment using GitHub Actions with Azure Static Web Apps.

### Azure Static Web Apps Deployment

The GitHub Actions workflow automatically:

1. Builds and tests the application on every push and pull request
2. Deploys to Azure Static Web Apps when changes are pushed to the main branch

The workflow is defined in `.github/workflows/azure-deploy.yml`.

#### Infrastructure as Code with Terraform

This project uses Terraform to provision and manage Azure resources:

- **Resource Group**: A dedicated resource group for all application resources
- **Static Web App**: An Azure Static Web App for hosting the application

Terraform configuration files are located in the `terraform/azure` directory.

For detailed setup instructions, see [docs/AZURE_STATIC_WEB_APPS_GUIDE.md](docs/AZURE_STATIC_WEB_APPS_GUIDE.md)

#### Required Azure Secret

To enable automated deployment to Azure Static Web Apps, add this secret to your GitHub repository:

- `AZURE_STATIC_WEB_APPS_API_TOKEN`: Your Static Web Apps deployment token from Terraform output

#### Finding Your Deployment URL

After successful deployment, you can find your application URL:

1. **From Terraform Output**:
   ```bash
   cd terraform/azure
   terraform output static_web_app_url
   ```

2. **In the GitHub Actions workflow output**:
   - Go to your GitHub repository
   - Click on the "Actions" tab
   - Select the most recent successful workflow run
   - Look for the deployment URL in the "Deploy to Azure Static Web Apps" step

3. **In the Azure Portal**:
   - Log in to the [Azure Portal](https://portal.azure.com)
   - Navigate to the `healthcare-document-center-rg` resource group
   - Click on your Static Web App resource
   - On the overview page, find the URL labeled as "URL" or "Default domain"

For detailed instructions on verifying your deployment and troubleshooting common issues, see [Deployment Verification Guide](./docs/DEPLOYMENT_VERIFICATION_GUIDE.md).

### 🎉 Application Successfully Deployed!

The Healthcare Document Center is now deployed and available at:
**[https://red-cliff-073c7330f.2.azurestaticapps.net](https://red-cliff-073c7330f.2.azurestaticapps.net)**

For more information about the deployment:
- [Deployment Success Guide](./docs/DEPLOYMENT_SUCCESS.md) - Details about your deployed application
- [Deployment Fixes Summary](./docs/DEPLOYMENT_FIXES_SUMMARY.md) - Summary of all fixes implemented for deployment issues

### Deployment Tools

You can use our verification scripts to check for existing resources and import them into Terraform:
```bash
# Check if resources exist and import them if found
./scripts/check-and-import-resources.sh

# If you encounter persistent ResourceNotFound errors
# See docs/MANUAL_DEPLOYMENT_GUIDE.md for step-by-step instructions
```

### Manual Deployment

If needed, you can also deploy manually using [Azure Static Web Apps](https://azure.microsoft.com/en-us/services/app-service/static/).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more options.
