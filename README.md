# SaluLink Chronic Treatment App

A medical workflow automation tool designed to support doctors in the diagnosis, treatment, and ongoing management of chronic disease patients within medical scheme frameworks.

## Features

- **ClinicalBERT Integration**: Automated extraction of conditions from clinical notes
- **ICD-10 Mapping**: Automatic mapping of conditions to ICD-10 codes
- **Treatment Protocol Selection**: Diagnostic and ongoing management basket selection
- **Medication Matching**: Scheme-approved medication selection with coverage information
- **Claim Compilation**: Complete claim export as PDF

## Prerequisites

- Node.js 18+ and npm
- Hugging Face API token (for ClinicalBERT)

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Create a `.env.local` file in the root directory:
   ```
   HF_TOKEN=your_huggingface_token_here
   ```

3. **Verify CSV Files**
   Ensure the following CSV files are in the root directory:
   - `Cardiovascular and Endocrine Conditions.csv`
   - `Cardiovascular and Endocrine Treatments.csv`
   - `Cardiovascular and Endocrine Medicine.csv`

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Open Browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Workflow Steps

1. **Clinical Note Input**: Enter or paste patient clinical notes
2. **Condition Detection**: ClinicalBERT analyzes and detects potential conditions
3. **Condition Confirmation**: Doctor selects the correct condition
4. **ICD-10 Selection**: Select relevant ICD-10 codes for the condition
5. **Diagnostic Basket**: Choose diagnostic procedures
6. **Management Basket**: Select ongoing management procedures
7. **Medication Selection**: Choose approved medications based on patient's plan
8. **Medication Registration**: Add registration notes for chronic medication
9. **Claim Compilation**: Review and export complete claim as PDF

## Project Structure

```
├── app/
│   ├── api/              # API routes (ClinicalBERT, CSV data)
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Main page
├── components/
│   ├── Sidebar.tsx       # Navigation sidebar
│   └── WorkflowSteps.tsx # Workflow step components
├── lib/
│   ├── authi.ts          # Authi 1.0 engine utilities
│   ├── caseStorage.ts    # Case storage utilities
│   ├── clinicalbert.ts   # ClinicalBERT condition detection
│   ├── pdfExport.ts      # PDF export functionality
│   └── types.ts          # TypeScript type definitions
└── Cardiovascular and Endocrine *.csv  # Data files
```

## Technologies Used

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **jsPDF**: PDF generation library
- **csv-parse**: CSV file parsing

## Notes

- The app uses browser localStorage for case storage (in production, use a database)
- ClinicalBERT API requires a valid Hugging Face token
- CSV files are parsed server-side through API routes
- PDF exports are generated client-side

## License

Private - SaluLink Internal Use Only

