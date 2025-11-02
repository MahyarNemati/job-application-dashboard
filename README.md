# 🎯 JobHunter - Automated Job Application Dashboard

A beautiful, dark-themed dashboard application for automating job applications. Upload your resume and let the system automatically find and apply to jobs from multiple sources including LinkedIn, Indeed, Glassdoor, and Monster.

![Dashboard Preview](https://img.shields.io/badge/Status-Ready-success?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.3-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=for-the-badge&logo=typescript)

## ✨ Features

- **📊 Comprehensive Dashboard**: Track your job applications with beautiful visualizations and statistics
- **📄 Real Resume Upload**: Actually upload and store your resume on the server
- **🤖 Real Job Search**: Search real jobs from Adzuna API or SerpAPI
- **⚡ One-Click Auto-Apply**: Click a button to search jobs and create applications automatically
- **💾 Real Database**: SQLite database stores all your data persistently
- **📝 Application Tracking**: Monitor all your applications, interviews, and offers with real data
- **🌙 Dark Theme**: Sleek, modern dark theme inspired by Cursor's interface
- **📱 Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **⚙️ Customizable Settings**: Configure job keywords, location, and application limits

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd git
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Set up API keys for real job search:
   - Get free API keys from [Adzuna](https://developer.adzuna.com/) or [SerpAPI](https://serpapi.com/)
   - Copy `.env.example` to `.env`
   - Add your API keys to `.env`

4. Start both frontend and backend:
```bash
npm run dev:all
```

5. Open your browser and navigate to:
```
http://localhost:5173
```

### 🎯 Quick Start Guide

1. **Upload Your Resume**: Go to the "Resume" section and upload your PDF or Word resume
2. **Configure Search**: Set your job keywords (e.g., "developer"), location (e.g., "us"), and max applications
3. **Click "Start Auto-Apply Now"**: The system will search for jobs and create application records
4. **View Applications**: Check the "Applications" page to see all your job applications
5. **Track Progress**: Monitor your statistics on the Dashboard

## 📦 Build for Production

```bash
npm run build
```

The build output will be in the `dist` folder, ready to be deployed.

## 🎨 Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Pure CSS with CSS Variables for theming
- **Icons**: Lucide React
- **Routing**: React Router DOM

## 📂 Project Structure

```
git/
├── src/
│   ├── components/
│   │   ├── Dashboard.tsx          # Main dashboard with statistics
│   │   ├── Dashboard.css
│   │   ├── Sidebar.tsx            # Navigation sidebar
│   │   ├── Sidebar.css
│   │   ├── ResumeUpload.tsx       # Resume upload interface
│   │   ├── ResumeUpload.css
│   │   ├── JobApplications.tsx    # Job applications list
│   │   └── JobApplications.css
│   ├── App.tsx                    # Main application component
│   ├── App.css
│   ├── main.tsx                   # Application entry point
│   ├── index.css                  # Global styles and theme
│   └── types.ts                   # TypeScript type definitions
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🎯 How It Works

1. **Upload Resume**: Upload your resume in PDF or Word format
2. **Auto-Search**: The system searches multiple job boards for relevant positions
3. **Smart Apply**: Automatically applies to matching jobs with your resume
4. **Track Progress**: Monitor applications, interviews, and responses from your dashboard

## 🌈 Features Breakdown

### Dashboard
- **Statistics Cards**: Total applications, applications today, pending applications, and interviews
- **Success Rate Visualization**: Circular progress indicator showing application success rate
- **Source Distribution**: Bar chart showing applications by job source
- **Recent Applications**: List of most recent job applications with status badges

### Job Applications
- **Search & Filter**: Search by job title, company, or location
- **Status Filtering**: Filter by application status (pending, applied, interview, rejected, offer)
- **Sorting Options**: Sort by date or company name
- **Detailed Cards**: Each application shows job details, location, salary, and application date

### Resume Management
- **Drag & Drop Upload**: Easy file upload with drag-and-drop support
- **File Validation**: Automatic validation for PDF and Word documents
- **Settings Configuration**: Customize daily application limits and job sources
- **Auto-Apply Toggle**: Enable/disable automatic job applications

## 🎨 Theme Customization

The app uses CSS variables for easy theme customization. Edit `src/index.css` to modify colors:

```css
:root {
  --bg-primary: #1a1a1a;
  --bg-secondary: #2a2a2a;
  --accent-primary: #6b7ef9;
  --text-primary: #e0e0e0;
  /* ... more variables */
}
```

## 🔧 Configuration

### Job Sources
Configure which job boards to search in the Resume section:
- LinkedIn
- Indeed
- Glassdoor
- Monster

### Application Limits
Set daily application limits (1-50 applications per day) to manage your job search pace.

## 📱 Responsive Design

The dashboard is fully responsive and works seamlessly across:
- 💻 Desktop (1400px and above)
- 📱 Tablet (768px - 1400px)
- 📱 Mobile (below 768px)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Design inspired by Cursor's beautiful dark interface
- Icons provided by Lucide React
- Built with React and TypeScript

## 📞 Support

For support, please open an issue in the GitHub repository.

---

**Happy Job Hunting! 🎉**

