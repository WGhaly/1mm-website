# 1 Million Minds Website

A complete website for the 1 Million Minds (1MM) national innovation movement in Egypt.

## Features

- **One-Page Website**: Modern, responsive landing page with all key information
- **Contact Form**: All CTAs throughout the site lead to a contact form
- **Admin Panel**: View and manage contact form submissions
- **SQLite Database**: Simple database to store contact requests
- **Brand Colors**: Uses the official 1MM color palette (#62A7FF, #F7F9FC, #343A40)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Access the website:
- Main website: http://localhost:3000
- Admin panel: http://localhost:3000/admin

## Project Structure

```
/
├── public/
│   ├── index.html       # Main one-pager website
│   ├── admin.html       # Admin panel
│   ├── styles.css       # Main styles
│   ├── admin.css        # Admin panel styles
│   ├── script.js        # Frontend JavaScript
│   └── admin.js         # Admin panel JavaScript
├── server.js            # Express server & API routes
├── database.db          # SQLite database (auto-created)
├── package.json         # Dependencies
└── README.md           # This file
```

## API Endpoints

- `POST /api/contact` - Submit a contact form
- `GET /api/admin/contacts` - Get all contact requests
- `DELETE /api/admin/contacts/:id` - Delete a contact request

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Styling**: Custom CSS with brand colors

## Contact Form Fields

- Name (required)
- Email (required)
- Phone (optional)
- Organization/University (optional)
- Interest Category (required)
- Message (required)

## Admin Panel Features

- View all contact submissions
- See total number of contacts
- Delete individual contacts
- Auto-refresh functionality
- Formatted timestamps
- Category badges
