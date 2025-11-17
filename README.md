# Camera System Configurator

An interactive web application for configuring and pricing Ubiquiti camera system upgrades for commercial buildings.

## Features

- **Interactive Camera Selection**: Choose cameras by location or individual zones
- **Smart Infrastructure Calculation**: Automatically calculates required adapters, cable runs, and equipment
- **Cable Strategy Options**: Compare costs between using existing coax cables vs. new ethernet runs
- **Real-time Pricing**: See total costs update instantly as you make selections
- **Bill of Materials Generator**: Export detailed quotes with all components and labor
- **Retention Calculator**: Estimates video storage retention based on camera count

## Tech Stack

- **Next.js 14+** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **React Hooks** - State management with useState and useMemo

## Deployment to Vercel

### Option 1: Deploy with Vercel CLI

1. Install Vercel CLI globally:
```bash
npm i -g vercel
```

2. Navigate to the project directory:
```bash
cd camera-system-app
```

3. Run the deployment command:
```bash
vercel
```

4. Follow the prompts:
   - Confirm the directory
   - Link to existing project or create new
   - Choose project name (e.g., "camera-system-configurator")
   - Confirm detected framework (Next.js)

### Option 2: Deploy via GitHub

1. Push this code to a GitHub repository

2. Go to [vercel.com](https://vercel.com) and sign in

3. Click "New Project"

4. Import your GitHub repository

5. Vercel will auto-detect Next.js and configure build settings

6. Click "Deploy"

### Option 3: Manual Deployment

1. Create a new project on [vercel.com](https://vercel.com)

2. Upload the project files or connect via Git

3. Use these build settings:
   - Framework Preset: Next.js
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
camera-system-app/
├── app/
│   ├── globals.css      # Global styles with Tailwind
│   ├── layout.tsx       # Root layout component
│   └── page.tsx         # Main configurator component
├── public/              # Static files
├── next.config.js       # Next.js configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Project dependencies
```

## Environment Variables

No environment variables are required for basic deployment. The app runs entirely client-side.

## Customization

### Adding New Camera Locations

Edit the `locations` object in `app/page.tsx` to add new areas:

```typescript
newLocation: {
  name: "New Area",
  zones: [
    { 
      id: "unique-id", 
      name: "Zone Name", 
      existing: false, 
      cameraType: "indoor", 
      cableType: "coax" 
    }
  ]
}
```

### Updating Prices

Modify the `products` object in `app/page.tsx` to update pricing:

```typescript
products: {
  cameras: {
    g5Turret: { name: "G5 Turret", price: 129 }
  }
}
```

## License

MIT

## Support

For questions about the camera system configuration, contact your facilities management team.
For technical issues with the app, please create an issue in the GitHub repository.
