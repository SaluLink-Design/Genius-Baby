# Quick Setup Guide

## 1. Install Dependencies

```bash
npm install
```

## 2. Set Up Environment Variable

Create `.env.local` file:

```bash
echo "HF_TOKEN=your_huggingface_token_here" > .env.local
```

Replace `your_huggingface_token_here` with your actual Hugging Face API token.

To get a token:
1. Go to https://huggingface.co/settings/tokens
2. Create a new token with read access
3. Copy the token to your `.env.local` file

## 3. Verify CSV Files

Ensure these files are in the root directory:
- `Cardiovascular and Endocrine Conditions.csv`
- `Cardiovascular and Endocrine Treatments.csv`
- `Cardiovascular and Endocrine Medicine.csv`

## 4. Run the App

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Troubleshooting

### CSV Parsing Issues
If you encounter issues with CSV parsing, verify the CSV files have the correct structure:
- Conditions CSV: `CHRONIC CONDITIONS,ICD-C0DE,ICD-CODE DESCRIPTION`
- Treatments CSV: Has 2 header rows, then data rows
- Medicines CSV: `CHRONIC DISEASE LIST CONDITION,CDA FOR CORE...,MEDICINE CLASS,ACTIVE INGREDIENT,MEDICINE NAME AND STRENGTH`

### ClinicalBERT API Errors
- Verify your `HF_TOKEN` is set correctly
- Check that the token has the necessary permissions
- Ensure you're connected to the internet

### Build Errors
If you see TypeScript errors during build:
```bash
npm run build
```

Make sure all dependencies are installed:
```bash
npm install --force
```

