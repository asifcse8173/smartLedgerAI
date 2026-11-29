# SmartLedger AI - AI Expense Tracker

A modern, AI-powered expense tracker built for hackathons. Upload receipts, automatically extract expense data using Amazon Bedrock, and track your spending with beautiful analytics.

## ✨ Features

- **Dashboard** - Total expenses, monthly spending, budget tracking with visual progress
- **Receipt Upload** - Drag & drop receipt images for AI-powered extraction
- **AI Extraction** - Amazon Bedrock extracts merchant, amount, date, category, and currency
- **Verification Form** - Review and edit AI-extracted data before saving
- **Manual Entry** - Add, edit, and delete expenses manually
- **Transactions List** - Search, filter by category, sort by any column
- **Analytics** - Monthly trends, category breakdown, weekly spending, top merchants
- **Responsive Design** - Works beautifully on desktop and mobile
- **Demo Mode** - Runs fully offline with mock AI for hackathon demos

## 🏗️ Architecture

```mermaid
graph TB
    subgraph Frontend
        UI[React + Vite + Tailwind]
    end

    subgraph Backend[AWS Serverless]
        API[API Gateway]
        ExpensesFn[Expenses Lambda]
        ReceiptFn[Receipt AI Lambda]
    end

    subgraph Data
        DynamoDB[(DynamoDB)]
        S3[(S3 Private Bucket)]
    end

    subgraph AI
        Bedrock[Amazon Bedrock<br/>Claude 3 Haiku]
    end

    UI --> API
    API --> ExpensesFn
    API --> ReceiptFn
    ExpensesFn --> DynamoDB
    ReceiptFn --> S3
    ReceiptFn --> Bedrock
```

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **AWS CLI** configured (for deployment)
- **AWS SAM CLI** (for deployment)
- **Git**

### Windows Installation

```powershell
# Install Node.js (via winget)
winget install OpenJS.NodeJS

# Install AWS CLI
winget install Amazon.AWSCLI

# Install AWS SAM CLI
winget install Amazon.SAMCLI

# Verify installations
node --version
npm --version
aws --version
sam --version
```

## 🚀 Quick Start (Local Development)

### 1. Clone and Install

```bash
cd SmartLedgerAI

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend/functions/expenses
npm install

cd ../receipt-ai
npm install
```

### 2. Run Frontend

```bash
cd SmartLedgerAI/frontend
npm run dev
```

Frontend runs at **http://localhost:3000**

### 3. Run Backend (Optional - for full API)

Terminal 1 - Expenses API:
```bash
cd SmartLedgerAI/backend/functions/expenses
npm start
```

Terminal 2 - Receipt AI API:
```bash
cd SmartLedgerAI/backend/functions/receipt-ai
npm start
```

Backend APIs run at:
- Expenses: **http://localhost:3001**
- Receipt AI: **http://localhost:3002**
- The Vite `/api` proxy routes expenses to port 3001 and receipt extraction to port 3002.

### 4. Demo Mode

The local backend servers run in **Demo Mode** by default (no AWS credentials needed):
- Mock AI extraction based on filename
- Expenses stored in backend memory while the server is running
- Full functionality for hackathon demos

## ☁️ AWS Deployment

### 1. Configure AWS Credentials

```bash
aws configure
# Enter your AWS Access Key ID, Secret Access Key, and region
```

### 2. Deploy with SAM

```bash
cd SmartLedgerAI

# Build
sam build

# Deploy (guided first time)
sam deploy --guided

# Subsequent deployments
sam deploy
```

### 3. Deployment Outputs

After deployment, you'll get:
- **API Gateway URL** - Your production API endpoint
- **DynamoDB Table** - Expense storage
- **S3 Bucket** - Receipt images (private, encrypted)
- **Lambda Functions** - Expenses API & Receipt AI

### 4. Enable Bedrock Access

In AWS Console:
1. Go to **Amazon Bedrock** → **Model access**
2. Request access to **Anthropic Claude 3 Haiku**
3. Wait for approval (usually instant)

### 5. Update Frontend Config

Create `.env` in frontend:
```env
VITE_API_BASE=https://your-api-id.execute-api.region.amazonaws.com/prod
```

Then rebuild and redeploy frontend (or host on S3/CloudFront/Amplify).

## ⚙️ Environment Variables

### Frontend (.env)
```env
VITE_API_BASE=/api  # Local proxy or production API URL
```

### Backend (Lambda Environment)
| Variable | Description | Default |
|----------|-------------|---------|
| `AWS_REGION` | AWS region | `us-east-1` |
| `EXPENSES_TABLE` | DynamoDB table name | Auto from SAM |
| `RECEIPTS_BUCKET` | S3 bucket name | Auto from SAM |
| `BEDROCK_MODEL_ID` | Bedrock model ID | `anthropic.claude-3-haiku-20240307-v1:0` |

### Demo Mode Detection
The backend automatically detects demo mode when **AWS credentials are not configured**. No additional setup needed!

## 📁 Project Structure

```
SmartLedgerAI/
├── frontend/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── UploadReceipt.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── Settings.jsx
│   │   │   └── ExpenseForm.jsx
│   │   ├── utils/
│   │   │   └── api.js          # API client
│   │   ├── App.jsx             # Main app
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Tailwind + custom styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/
│   └── functions/
│       ├── expenses/           # Expenses CRUD Lambda
│       │   ├── app.js
│       │   └── package.json
│       └── receipt-ai/         # Receipt AI Lambda
│           ├── app.js
│           └── package.json
│
├── template.yaml               # AWS SAM template
├── openapi.yaml                # API Gateway spec
├── README.md
├── .gitignore
└── .env.example
```

## 🔐 Security Considerations

- **Least Privilege IAM** - Lambda functions have minimal required permissions
- **Private S3 Bucket** - No public access, encryption at rest (AES256)
- **Encrypted DynamoDB** - Server-side encryption enabled
- **No Hardcoded Secrets** - All config via environment variables
- **CORS Configured** - Restricted to known origins in production
- **Input Validation** - Both client and server-side validation
- **HTTPS Only** - API Gateway enforces TLS
- **Point-in-Time Recovery** - DynamoDB backup enabled

## 🧪 Testing

```bash
# Frontend
cd frontend
npm run build  # Verify production build

# Backend
cd backend/functions/expenses
npm test

cd ../receipt-ai
npm test
```

## 📦 Hackathon Demo Checklist

- [ ] Frontend runs at `npm run dev`
- [ ] Demo mode works (upload receipt → see mock extraction)
- [ ] Add/edit/delete expenses manually
- [ ] Dashboard shows totals and charts
- [ ] Transactions list with search/filter
- [ ] Analytics page with charts
- [ ] Responsive on mobile
- [ ] No console errors

## 🎯 Demo Tips

1. **Name receipt files** to trigger specific mock data:
   - `starbucks.jpg` → Starbucks, $5.50, Food & Dining
   - `amazon.png` → Amazon, $89.99, Shopping
   - `uber.jpeg` → Uber, $24.00, Transport

2. **Show the flow**: Upload → Verify → Save → See on Dashboard

3. **Highlight**: "Works completely offline for demo, connects to AWS in production"

## 🤝 Contributing

This is a hackathon MVP. For production use:
- Add authentication (Cognito/Auth0)
- Add user accounts and multi-user support
- Implement proper multipart parsing
- Add rate limiting and WAF
- Set up CI/CD pipeline
- Add comprehensive tests

## 📄 License

MIT License - Built for hackathon demonstration purposes.

## 🙏 Acknowledgments

- **Amazon Bedrock** for AI-powered receipt extraction
- **React, Vite, Tailwind CSS** for the frontend stack
- **AWS SAM** for infrastructure as code
- **Recharts** for beautiful visualizations

---

**Built with ❤️ for hackathons**