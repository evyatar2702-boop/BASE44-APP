import { useState, useEffect } from "react";

export const translations = {
  en: {
    // Layout / Navigation
    "nav.calendar": "Calendar",
    "nav.newJob": "New Job",
    "nav.reports": "Reports",
    "nav.settings": "Settings",
    "app.subtitle": "Professional Management System",

    // Calendar page
    "calendar.jobs": "jobs",
    "calendar.vacationDay": "Day Off",
    "calendar.noJobs": "No jobs today",
    "calendar.quickSummary": "Quick Summary",
    "calendar.completed": "Completed",
    "calendar.planned": "Planned",
    "calendar.total": "Total",
    "calendar.markVacations": "Mark Days Off",
    "calendar.editingVacations": "Editing Days Off",
    "calendar.editingVacationsHint": "Tap days to toggle selection",
    "calendar.saveChanges": "Save Changes",
    "calendar.cancel": "Cancel",
    "calendar.freeSlot": "Available · ",
    "calendar.loading": "Loading jobs...",

    // Add Appointment page
    "add.title": "New Job",
    "add.editTitle": "Edit Job",
    "add.subtitle": "Add a new job to the system",
    "add.editSubtitle": "Update job details",
    "add.customerDetails": "Customer Details",
    "add.customerName": "Customer Name *",
    "add.customerNamePlaceholder": "Enter customer name",
    "add.phone": "Phone",
    "add.phonePlaceholder": "050-1234567",
    "add.address": "Address *",
    "add.addressPlaceholder": "Full address",
    "add.area": "Area",
    "add.areaAutoDetected": "(auto-detected)",
    "add.areaPlaceholder": "Auto-detected from address",
    "add.privateHouse": "Private House",
    "add.floor": "Floor",
    "add.floorPlaceholder": "Floor #",
    "add.apartment": "Apt",
    "add.apartmentPlaceholder": "Apt #",
    "add.entryCode": "Entry Code",
    "add.entryCodePlaceholder": "Building code",
    "add.referralSource": "Who referred the customer?",
    "add.selectReferral": "Select referral source",
    "add.notes": "Additional Notes",
    "add.notesPlaceholder": "Additional notes for the job",
    "add.needsCoordination": "Missing details for this job",
    "add.markCoordination": "Flag for customer follow-up",
    "add.markedCoordination": "✓ Flagged for follow-up",
    "add.save": "Save Job",
    "add.saveChanges": "Save Changes",
    "add.saving": "Saving...",
    "add.images": "Customer Photos",

    // Service Selector
    "service.title": "Service Details",
    "service.sofa": "Sofa",
    "service.ac": "AC Unit",
    "service.mattress": "Mattress",
    "service.car": "Car Upholstery",
    "service.armchair": "Armchair",
    "service.carpet": "Carpet",
    "service.variablePrice": "Variable price",
    "service.perSqm": "per sqm",
    "service.pricePerArmchair": "Price per armchair",
    "service.howManySqm": "How many sqm?",
    "service.sqm": "sqm",
    "service.summary": "Service Summary:",
    "service.totalPrice": "Total price:",
    "service.discountedPrice": "Discounted price (optional)",

    // Weekly Calendar
    "calendar.selectDateTime": "Select Date & Time",
    "calendar.selectTime": "Select Time",
    "calendar.estimatedDuration": "Estimated work time (incl. travel)",
    "calendar.hours": "hr",
    "calendar.minutes": "min",

    // Appointment Card
    "card.privateHouse": "Private House",
    "card.floor": "Floor",
    "card.apt": "Apt",
    "card.code": "Code",

    // Appointment Details Modal
    "detail.dateTime": "Date & Time",
    "detail.phone": "Phone",
    "detail.address": "Address",
    "detail.propertyType": "Property Type",
    "detail.privateHouse": "Private House",
    "detail.buildingDetails": "Building Details",
    "detail.floor": "Floor:",
    "detail.apt": "Apt:",
    "detail.code": "Code:",
    "detail.referral": "Referral Source",
    "detail.customerReferral": "Customer referral:",
    "detail.unknownReferrer": "Unknown",
    "detail.serviceDescription": "Service Description",
    "detail.price": "Price",
    "detail.paymentMethod": "Payment Method",
    "detail.notes": "Notes",
    "detail.paymentMethodLabel": "Payment Method",
    "detail.updatePrice": "Update Price",
    "detail.completed": "Job Completed",
    "detail.chooseAction": "Choose Action",
    "detail.call": "Call",
    "detail.whatsapp": "Send WhatsApp",
    "detail.needsCoordination": "Needs customer follow-up",
    "detail.slideToComplete": "Slide to Complete",

    // Referral Selector
    "referral.title": "Who referred the customer?",
    "referral.searchPlaceholder": "Search customer...",
    "referral.unknownCustomer": "Unknown customer",
    "referral.cancel": "Cancel",
    "referral.confirm": "Confirm",
    "referral.spetz": "Spetz",
    "referral.zap": "Zap",
    "referral.digital": "Digital",
    "referral.customerReferral": "Customer Referral",

    // Day Appointments Modal
    "dayModal.title": "Jobs for",
    "dayModal.totalJobs": "Total",
    "dayModal.scheduledJobs": "scheduled jobs.",
    "dayModal.noJobs": "No jobs for this day.",

    // Region Editor
    "region.title": "Work Areas",
    "region.noPlaces": "No places in this area",
    "region.addPlace": "Add place...",
    "region.newAreaName": "New area name...",
    "region.addArea": "Area",
    "region.saving": "Saving...",

    // Settings
    "settings.title": "Settings",
    "settings.subtitle": "Manage system settings",
    "settings.language": "Language / שפה",
    "settings.display": "Display Settings",
    "settings.darkMode": "Dark Mode",
    "settings.darkModeDesc": "Enable dark mode to save battery",
    "settings.notifications": "Notifications",
    "settings.notificationsDesc": "Receive alerts for upcoming appointments",
    "settings.dataManagement": "Data Management",
    "settings.autoBackup": "Auto Backup",
    "settings.autoBackupDesc": "Automatically backup your data",
    "settings.exportData": "Export Data",
    "settings.importData": "Import Data",
    "settings.paymentMethods": "Payment Methods",
    "settings.editPayments": "Edit",
    "settings.active": "Active",
    "settings.inactive": "Inactive",
    "settings.editPaymentMethods": "Edit Payment Methods",
    "settings.chooseActive": "Choose which payment methods are active",
    "settings.save": "Save",
    "settings.helpSupport": "Help & Support",
    "settings.userGuide": "User Guide",
    "settings.contactSupport": "Contact Support",
    "settings.appInfo": "Appointment Management System",
    "settings.version": "Version 1.0.0",

    // Payment methods
    "payment.cash": "Cash",
    "payment.bit": "Bit",
    "payment.credit": "Credit Card",
    "payment.bankTransfer": "Bank Transfer",
    "payment.paypal": "PayPal",

    // Status
    "status.planned": "Planned",
    "status.completed": "Completed",
    "status.cancelled": "Cancelled",

    // Image Uploader
    "images.title": "Customer Photos",
    "images.add": "Add",
    "images.noImages": "No photos",

    // View Toggle
    "view.day": "Day",
    "view.week": "Week",
    "view.month": "Month",

    // Currency
    "settings.currency": "Currency",

    // General
    "general.deleteConfirm": "Are you sure you want to delete this job?",
  },

  he: {
    // Layout / Navigation
    "nav.calendar": "יומן",
    "nav.newJob": "עבודה חדשה",
    "nav.reports": "נתונים",
    "nav.settings": "הגדרות",
    "app.subtitle": "מערכת ניהול מקצועית",

    // Calendar page
    "calendar.jobs": "עבודות",
    "calendar.vacationDay": "יום חופש",
    "calendar.noJobs": "אין עבודות היום",
    "calendar.quickSummary": "סיכום מהיר",
    "calendar.completed": "הושלמו",
    "calendar.planned": "מתוכננים",
    "calendar.total": "סך הכל",
    "calendar.markVacations": "סימון ימי חופש",
    "calendar.editingVacations": "מצב עריכת ימי חופש",
    "calendar.editingVacationsHint": "לחץ על ימים כדי לסמן/לבטל סימון",
    "calendar.saveChanges": "שמור שינויים",
    "calendar.cancel": "בטל",
    "calendar.freeSlot": "פנוי לעבודה · ",
    "calendar.loading": "טוען עבודות...",

    // Add Appointment page
    "add.title": "עבודה חדשה",
    "add.editTitle": "ערוך עבודה",
    "add.subtitle": "הוסף עבודה חדשה למערכת",
    "add.editSubtitle": "עדכן את פרטי העבודה",
    "add.customerDetails": "פרטי לקוח",
    "add.customerName": "שם לקוח *",
    "add.customerNamePlaceholder": "הכנס שם לקוח",
    "add.phone": "טלפון",
    "add.phonePlaceholder": "050-1234567",
    "add.address": "כתובת *",
    "add.addressPlaceholder": "כתובת מלאה",
    "add.area": "אזור",
    "add.areaAutoDetected": "(זוהה אוטומטית)",
    "add.areaPlaceholder": "יזוהה אוטומטית מהכתובת",
    "add.privateHouse": "בית פרטי",
    "add.floor": "קומה",
    "add.floorPlaceholder": "מס' קומה",
    "add.apartment": "דירה",
    "add.apartmentPlaceholder": "מס' דירה",
    "add.entryCode": "קוד כניסה",
    "add.entryCodePlaceholder": "קוד בניין",
    "add.referralSource": "מי הפנה את הלקוח?",
    "add.selectReferral": "בחר מקור הפניה",
    "add.notes": "הערות נוספות",
    "add.notesPlaceholder": "הערות נוספות לעבודה",
    "add.needsCoordination": "חסרים פרטים לעבודה",
    "add.markCoordination": "סמן לתיאום עם הלקוח",
    "add.markedCoordination": "✓ מסומן לתיאום",
    "add.save": "שמור עבודה",
    "add.saveChanges": "שמור שינויים",
    "add.saving": "שומר...",
    "add.images": "תמונות מהלקוח",

    // Service Selector
    "service.title": "פרטי שירות",
    "service.sofa": "ספה",
    "service.ac": "מזגן",
    "service.mattress": "מזרן",
    "service.car": "ריפודי רכב",
    "service.armchair": "כורסה",
    "service.carpet": "שטיח",
    "service.variablePrice": "מחיר משתנה",
    "service.perSqm": "₪/מ״ר",
    "service.pricePerArmchair": "מחיר לכורסה",
    "service.howManySqm": "כמה מ״ר?",
    "service.sqm": "מ״ר",
    "service.summary": "סיכום השירות:",
    "service.totalPrice": "סה״כ מחיר:",
    "service.discountedPrice": "מחיר לאחר הנחה (אופציונלי)",

    // Weekly Calendar
    "calendar.selectDateTime": "בחירת תאריך ושעה",
    "calendar.selectTime": "בחר שעה",
    "calendar.estimatedDuration": "זמן עבודה משוער (כולל נסיעה)",
    "calendar.hours": "ש׳",
    "calendar.minutes": "ד׳",

    // Appointment Card
    "card.privateHouse": "בית פרטי",
    "card.floor": "קומה",
    "card.apt": "דירה",
    "card.code": "קוד",

    // Appointment Details Modal
    "detail.dateTime": "תאריך ושעה",
    "detail.phone": "טלפון",
    "detail.address": "כתובת",
    "detail.propertyType": "סוג נכס",
    "detail.privateHouse": "בית פרטי",
    "detail.buildingDetails": "פרטי בניין",
    "detail.floor": "קומה:",
    "detail.apt": "דירה:",
    "detail.code": "קוד:",
    "detail.referral": "מקור הפניה",
    "detail.customerReferral": "הפניית לקוח:",
    "detail.unknownReferrer": "לא צוין",
    "detail.serviceDescription": "תיאור שירות",
    "detail.price": "מחיר",
    "detail.paymentMethod": "שיטת תשלום",
    "detail.notes": "הערות",
    "detail.paymentMethodLabel": "שיטת תשלום",
    "detail.updatePrice": "עדכן מחיר",
    "detail.completed": "התור הושלם",
    "detail.chooseAction": "בחר פעולה",
    "detail.call": "התקשר",
    "detail.whatsapp": "שלח וואטסאפ",
    "detail.needsCoordination": "צריך לתאם עם הלקוח",
    "detail.slideToComplete": "החלק לסיום",

    // Referral Selector
    "referral.title": "מי הפנה את הלקוח?",
    "referral.searchPlaceholder": "חפש לקוח...",
    "referral.unknownCustomer": "לא ידוע מי הלקוח",
    "referral.cancel": "ביטול",
    "referral.confirm": "אישור",
    "referral.spetz": "ספץ",
    "referral.zap": "זאפ",
    "referral.digital": "דיגיטל",
    "referral.customerReferral": "לקוח הפנה",

    // Day Appointments Modal
    "dayModal.title": "עבודות ליום",
    "dayModal.totalJobs": "סה\"כ",
    "dayModal.scheduledJobs": "עבודות מתוכננות.",
    "dayModal.noJobs": "אין עבודות ליום זה.",

    // Region Editor
    "region.title": "אזורי עבודה",
    "region.noPlaces": "אין מקומות באזור זה",
    "region.addPlace": "הוסף מקום...",
    "region.newAreaName": "שם אזור חדש...",
    "region.addArea": "אזור",
    "region.saving": "שומר...",

    // Settings
    "settings.title": "הגדרות",
    "settings.subtitle": "נהל את הגדרות המערכת",
    "settings.language": "Language / שפה",
    "settings.display": "הגדרות תצוגה",
    "settings.darkMode": "מצב כהה",
    "settings.darkModeDesc": "הפעל מצב כהה לחיסכון בסוללה",
    "settings.notifications": "התראות",
    "settings.notificationsDesc": "קבל התראות על תורים קרבים",
    "settings.dataManagement": "ניהול נתונים",
    "settings.autoBackup": "גיבוי אוטומטי",
    "settings.autoBackupDesc": "גבה את הנתונים באופן אוטומטי",
    "settings.exportData": "ייצא נתונים",
    "settings.importData": "יבא נתונים",
    "settings.paymentMethods": "שיטות תשלום",
    "settings.editPayments": "עריכה",
    "settings.active": "פעיל",
    "settings.inactive": "לא פעיל",
    "settings.editPaymentMethods": "עריכת שיטות תשלום",
    "settings.chooseActive": "בחר אילו שיטות תשלום יהיו פעילות",
    "settings.save": "שמור",
    "settings.helpSupport": "עזרה ותמיכה",
    "settings.userGuide": "מדריך למשתמש",
    "settings.contactSupport": "צור קשר עם תמיכה",
    "settings.appInfo": "מערכת ניהול תורים",
    "settings.version": "גרסה 1.0.0",

    // Payment methods
    "payment.cash": "מזומן",
    "payment.bit": "ביט",
    "payment.credit": "אשראי",
    "payment.bankTransfer": "העברה בנקאית",
    "payment.paypal": "PayPal",

    // Status
    "status.planned": "מתוכנן",
    "status.completed": "בוצע",
    "status.cancelled": "בוטל",

    // Image Uploader
    "images.title": "תמונות מהלקוח",
    "images.add": "הוסף",
    "images.noImages": "אין תמונות",

    // View Toggle
    "view.day": "יום",
    "view.week": "שבוע",
    "view.month": "חודש",

    // Currency
    "settings.currency": "מטבע",

    // General
    "general.deleteConfirm": "האם אתה בטוח שברצונך למחוק את העבודה?",
  }
};

export function getCurrency() {
  return localStorage.getItem("appCurrency") || "₪";
}

export function setCurrency(symbol) {
  localStorage.setItem("appCurrency", symbol);
  window.dispatchEvent(new Event("currencyChange"));
}

export function useCurrency() {
  const [currency, setCurrencyState] = useState(getCurrency());
  useEffect(() => {
    const handler = () => setCurrencyState(getCurrency());
    window.addEventListener("currencyChange", handler);
    return () => window.removeEventListener("currencyChange", handler);
  }, []);
  return currency;
}

export function getLanguage() {
  return localStorage.getItem("appLanguage") || "he";
}

export function setLanguage(lang) {
  localStorage.setItem("appLanguage", lang);
  window.dispatchEvent(new Event("languageChange"));
}

export function t(key) {
  const lang = getLanguage();
  return (translations[lang] && translations[lang][key]) || (translations["en"] && translations["en"][key]) || key;
}

export function useLanguage() {
  const [lang, setLang] = useState(getLanguage());

  useEffect(() => {
    const handler = () => setLang(getLanguage());
    window.addEventListener("languageChange", handler);
    return () => window.removeEventListener("languageChange", handler);
  }, []);

  return lang;
}