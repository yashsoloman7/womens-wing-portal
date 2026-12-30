/* Mahila Sabha dashboard — XSS-safe DOM, role-aware views, EN/हिं bilingual */
const S = { user: null, cfg: null, route: "#dashboard", data: null, err: "", filter: "", period: "upcoming", roll: null, lang: "en" };
try { S.lang = localStorage.getItem("ww_lang") === "hi" ? "hi" : "en"; } catch {}

const T = {
  en: {
    signin_title: "Sign in to your account", phone_ph: "10-digit mobile number", pw_ph: "Password",
    lbl_phone: "Mobile number", lbl_password: "Password", btn_signin: "Sign in", welcome: "Welcome, ",
    signout: "Sign out", bell: "Notifications", err_req: "Request failed",
    nav_dashboard: "Home", nav_meetings: "Meetings & Visitation", nav_notifications: "Notices",
    nav_announcements: "Announcements", nav_directory: "Directory", nav_myattendance: "My Attendance",
    nav_reports: "Reports", nav_security: "Security", nav_password: "Password",
    role_secretary: "Secretary", role_area_representative: "Area Representative", role_member: "Member",
    kind_meeting: "Meeting", kind_visitation: "Visitation", kind_event: "Event", kind_other: "Other",
    hdr_secretary: "Mahila Sabha · Secretary", hdr_rep: "Mahila Sabha · Area Representative", hdr_member: "Mahila Sabha",
    side_member_code: "Member code · ", side_local: "Local test build · ",
    eyebrow: "Christian Community Church · Sector-6, Bhilai", greet: "Namaste, ",
    banner_change: "⚠️ Please change your temporary password before using the dashboard.", btn_changenow: "Change now",
    recent_signin: "🔐 Recent sign-in: ", wasnt_you: " — wasn't this you?", btn_changepw: "Change password",
    stat_upcoming: "Upcoming meetings & visitations", stat_unread: "Unread notifications", stat_present: "Attendance marked present",
    h_upcoming: "Upcoming Meetings & Visitation", btn_viewall: "View all",
    empty_upcoming: "No upcoming meetings or visitations.", h_notif_latest: "Latest Notifications",
    btn_all: "All", empty_notifs: "No notifications yet.",
    h_meetings: "Meetings & Visitation", btn_post: "+ Post details", f_upcoming: "Upcoming", f_past: "Past",
    f_all: "All", f_meetings: "Meetings", f_visit: "Visitations", f_events: "Events", f_other: "Other",
    empty_none: "Nothing here yet.", btn_fill: "Fill attendance", btn_viewreg: "View register", btn_details: "Details",
    locked_tag: "🔒 locked", btn_back: "← Meetings & Visitation", open_tag: "Open", locked2: "🔒 Locked",
    banner_roll: "Attendance is filled only by Area Representatives / Secretary. Roll is auto-generated from the member list; every change is audited.",
    h_roll: "Attendance roll", btn_allpresent: "Mark all present", btn_submit_reg: "Submit register",
    empty_members: "No members in this area.", txt_countersign: "Second-person verification prevents unilateral changes",
    btn_countersign: "Countersign & lock", btn_unlock: "Unlock register (logged)", marked: " · marked ",
    reason_ph: "Reason (required)", st_present: "Present", st_absent: "Absent", st_excused: "Excused", st_notmarked: "Not marked",
    t_att_saved: "Attendance saved", t_reason_req: "Reason required", t_all_marked: "All rows already marked",
    t_all_present: "All present marked", t_reg_submitted: "Register submitted", t_cs_locked: "Countersigned & locked",
    t_reg_unlocked: "Register unlocked", unlock_prompt: "Reason for unlocking (audit logged):",
    h_post: "Post Meeting / Visitation / Event", lbl_type: "Type", lbl_title: "Title", lbl_when: "Date & time",
    lbl_venue: "Venue / Address", lbl_audience: "Audience", lbl_area: "Area", lbl_details: "Details",
    lbl_notes: "Private visitation / pastoral notes", title_ph: "e.g. Monthly Mahila Sabha Devotion",
    venue_ph: "Church / venue / address", desc_ph: "Details, agenda, instructions...",
    notes_ph: "Private pastoral notes (Secretary & Area Rep only)", quick_lbl: "Visitation locations from church register:",
    aud_all_church: "All areas (church-wide)", aud_area: "Specific area", aud_my_area: "My area",
    btn_publish: "Publish & generate attendance roll", t_posted: "Posted — attendance roll generated",
    h_notif: "Notifications", btn_markread: "Mark all read", t_read: "Marked as read", empty_notif2: "No notifications.",
    h_ann: "Post announcement", ann_title_ph: "Announcement title", msg_ph: "Message", btn_publish2: "Publish",
    t_ann: "Announcement published", aud_all: "All areas",
    h_enrol: "Enrol a member", name_ph: "Full name", mob_ph: "10-digit mobile", btn_add: "+ Add member",
    t_enrolled: " enrolled — password saved on server", h_directory: "Directory", dir_count: " records visible to your role",
    th_code: "Code", th_name: "Name", th_mobile: "Mobile", th_role: "Role", th_area: "Area", th_dob: "DOB",
    my_pct: "Present among marked activities", my_count: "Activities with attendance recorded",
    th_activity: "Activity", th_type: "Type", th_date: "Date", th_status: "Your status",
    h_reports: "Attendance Reports", rep_note: "Only your permitted area(s) are shown",
    th_present: "Present", th_absent: "Absent", th_excused: "Excused", th_notmarked: "Not marked", th_register: "Register",
    btn_open: "Open", h_security: "Security & Audit Log", sec_only: "Secretary only", h_logins: "Recent logins",
    th_time: "Time (UTC)", th_member: "Member", th_result: "Result", th_device: "Device", h_audit: "Audit trail",
    th_actor: "Actor", th_action: "Action", th_target: "Target", th_detail: "Detail",
    h_pw: "Change password", cur_ph: "Current password", new_ph: "New password (min 10 chars)",
    lbl_newpw: "New password", btn_update_pw: "Update password", t_pw_updated: "Password updated",
    nav_data: "Data Manager", h_data: "Data Manager", data_note: "Changes are live immediately — no restart needed.",
    adm_ph: "Special password", adm_new_ph: "New special password", adm_set: "Special password is set ✓",
    adm_notset: "No special password yet — set it below", adm_hint: "Type the special password once at the top, then use Edit / Remove. Every change is audit-logged.",
    btn_set_pw: "Set / change", t_pw_set: "Special password saved", err_pw_len: "Use at least 8 characters",
    h_add_user: "Add member / representative", h_edit_user: "Edit: ", btn_save_user: "+ Add", btn_save_changes: "Save changes", btn_cancel: "Cancel",
    lbl_role: "Role", t_user_added: " added — password saved on server", t_user_updated: "Updated",
    btn_edit: "Edit", btn_remove: "Remove", confirm_remove: "Remove ", confirm_act: "Remove this activity and its attendance register?", confirm_area: "Remove this empty area?",
    t_removed: "Removed", t_enter_pw: "Enter the special password first",
    h_users: "People", h_areas: "Areas", area_ph: "New area name", btn_add_area: "+ Add area", t_area_added: "Area added",
    h_acts: "Activities (meetings & visitations)", h_anns: "Announcements",
  },
  hi: {
    signin_title: "अपने खाते में साइन इन करें", phone_ph: "10 अंकों का मोबाइल नंबर", pw_ph: "पासवर्ड",
    lbl_phone: "मोबाइल नंबर", lbl_password: "पासवर्ड", btn_signin: "साइन इन", welcome: "स्वागत है, ",
    signout: "साइन आउट", bell: "सूचनाएँ", err_req: "अनुरोध विफल",
    nav_dashboard: "होम", nav_meetings: "बैठकें एवं भ्रमण", nav_notifications: "सूचनाएँ",
    nav_announcements: "घोषणाएँ", nav_directory: "निर्देशिका", nav_myattendance: "मेरी उपस्थिति",
    nav_reports: "रिपोर्ट्स", nav_security: "सुरक्षा", nav_password: "पासवर्ड",
    role_secretary: "सचिव", role_area_representative: "क्षेत्र प्रतिनिधि", role_member: "सदस्य",
    kind_meeting: "बैठक", kind_visitation: "भ्रमण", kind_event: "कार्यक्रम", kind_other: "अन्य",
    hdr_secretary: "महिला सभा · सचिव", hdr_rep: "महिला सभा · क्षेत्र प्रतिनिधि", hdr_member: "महिला सभा",
    side_member_code: "सदस्य कोड · ", side_local: "लोकल टेस्ट बिल्ड · ",
    eyebrow: "क्रिश्चियन कम्युनिटी चर्च · सेक्टर-6, भिलाई", greet: "नमस्ते, ",
    banner_change: "⚠️ डैशबोर्ड उपयोग से पहले कृपया अपना अस्थायी पासवर्ड बदलें।", btn_changenow: "अभी बदलें",
    recent_signin: "🔐 हाल की साइन-इन: ", wasnt_you: " — क्या यह आप नहीं थे?", btn_changepw: "पासवर्ड बदलें",
    stat_upcoming: "आगामी बैठकें एवं भ्रमण", stat_unread: "अपठित सूचनाएँ", stat_present: "उपस्थिति दर्ज (उपस्थित)",
    h_upcoming: "आगामी बैठकें एवं भ्रमण", btn_viewall: "सभी देखें",
    empty_upcoming: "कोई आगामी बैठक या भ्रमण नहीं।", h_notif_latest: "नवीनतम सूचनाएँ",
    btn_all: "सभी", empty_notifs: "अभी कोई सूचना नहीं।",
    h_meetings: "बैठकें एवं भ्रमण", btn_post: "+ विवरण पोस्ट करें", f_upcoming: "आगामी", f_past: "पिछली",
    f_all: "सभी", f_meetings: "बैठकें", f_visit: "भ्रमण", f_events: "कार्यक्रम", f_other: "अन्य",
    empty_none: "यहाँ अभी कुछ नहीं है।", btn_fill: "उपस्थिति भरें", btn_viewreg: "रजिस्टर देखें", btn_details: "विवरण",
    locked_tag: "🔒 लॉक", btn_back: "← बैठकें एवं भ्रमण", open_tag: "खुला", locked2: "🔒 लॉक",
    banner_roll: "उपस्थिति केवल क्षेत्र प्रतिनिधि / सचिव द्वारा भरी जाती है। रजिस्टर सदस्य सूची से स्वतः बनता है; हर बदलाव ऑडिट में दर्ज होता है।",
    h_roll: "उपस्थिति रजिस्टर", btn_allpresent: "सभी उपस्थित करें", btn_submit_reg: "रजिस्टर जमा करें",
    empty_members: "इस क्षेत्र में कोई सदस्य नहीं।", txt_countersign: "दूसरे व्यक्ति की पुष्टि से एकतरफा बदलाव रुकता है",
    btn_countersign: "पुष्टि करें व लॉक करें", btn_unlock: "रजिस्टर अनलॉक करें (दर्ज होगा)", marked: " · दर्ज ",
    reason_ph: "कारण (आवश्यक)", st_present: "उपस्थित", st_absent: "अनुपस्थित", st_excused: "छूट", st_notmarked: "अदर्शित",
    t_att_saved: "उपस्थिति सहेजी गई", t_reason_req: "कारण आवश्यक है", t_all_marked: "सभी पंक्तियाँ पहले दर्ज हैं",
    t_all_present: "सभी उपस्थित दर्ज", t_reg_submitted: "रजिस्टर जमा हुआ", t_cs_locked: "पुष्टि हुई व लॉक हुआ",
    t_reg_unlocked: "रजिस्टर अनलॉक हुआ", unlock_prompt: "अनलॉक का कारण (ऑडिट में दर्ज होगा):",
    h_post: "बैठक / भ्रमण / कार्यक्रम पोस्ट करें", lbl_type: "प्रकार", lbl_title: "शीर्षक", lbl_when: "दिनांक व समय",
    lbl_venue: "स्थान / पता", lbl_audience: "किसके लिए", lbl_area: "क्षेत्र", lbl_details: "विवरण",
    lbl_notes: "गोपनीय भ्रमण / पाष्टरल नोट्स", title_ph: "जैसे: मासिक महिला सभा भक्ति सभा",
    venue_ph: "चर्च / स्थान / पता", desc_ph: "विवरण, कार्यसूची, निर्देश...",
    notes_ph: "गोपनीय नोट्स (केवल सचिव व क्षेत्र प्रतिनिधि)", quick_lbl: "चर्च रजिस्टर के भ्रमण स्थान:",
    aud_all_church: "सभी क्षेत्र (पूरा चर्च)", aud_area: "विशिष्ट क्षेत्र", aud_my_area: "मेरा क्षेत्र",
    btn_publish: "प्रकाशित करें व उपस्थिति रजिस्टर बनाएं", t_posted: "पोस्ट हुआ — उपस्थिति रजिस्टर बन गया",
    h_notif: "सूचनाएँ", btn_markread: "सभी पढ़ी हुई मार्क करें", t_read: "पढ़ा हुआ चिह्नित", empty_notif2: "कोई सूचना नहीं।",
    h_ann: "घोषणा पोस्ट करें", ann_title_ph: "घोषणा का शीर्षक", msg_ph: "संदेश", btn_publish2: "प्रकाशित करें",
    t_ann: "घोषणा प्रकाशित हुई", aud_all: "सभी क्षेत्र",
    h_enrol: "सदस्य जोड़ें", name_ph: "पूरा नाम", mob_ph: "10 अंकों का मोबाइल", btn_add: "+ सदस्य जोड़ें",
    t_enrolled: " जोड़ा गया — पासवर्ड सर्वर पर सहेजा गया", h_directory: "निर्देशिका", dir_count: " रिकॉर्ड आपकी भूमिका के अनुसार दिखे",
    th_code: "कोड", th_name: "नाम", th_mobile: "मोबाइल", th_role: "भूमिका", th_area: "क्षेत्र", th_dob: "जन्म तिथि",
    my_pct: "दर्ज गतिविधियों में उपस्थित", my_count: "उपस्थिति दर्ज गतिविधियाँ",
    th_activity: "गतिविधि", th_type: "प्रकार", th_date: "दिनांक", th_status: "आपकी स्थिति",
    h_reports: "उपस्थिति रिपोर्ट", rep_note: "केवल आपके अधिकृत क्षेत्र दिखाए गए",
    th_present: "उपस्थित", th_absent: "अनुपस्थित", th_excused: "छूट", th_notmarked: "अदर्शित", th_register: "रजिस्टर",
    btn_open: "खोलें", h_security: "सुरक्षा व ऑडिट लॉग", sec_only: "केवल सचिव", h_logins: "हाल की लॉगिन",
    th_time: "समय (UTC)", th_member: "सदस्य", th_result: "परिणाम", th_device: "डिवाइस", h_audit: "ऑडिट ट्रेल",
    th_actor: "कर्ता", th_action: "क्रिया", th_target: "लक्ष्य", th_detail: "विवरण",
    h_pw: "पासवर्ड बदलें", cur_ph: "वर्तमान पासवर्ड", new_ph: "नया पासवर्ड (न्यूनतम 10 अक्षर)",
    lbl_newpw: "नया पासवर्ड", btn_update_pw: "पासवर्ड अद्यतन करें", t_pw_updated: "पासवर्ड अद्यतन हुआ",
    nav_data: "डेटा प्रबंधन", h_data: "डेटा प्रबंधन", data_note: "बदलाव तुरंत लागू होते हैं — रीस्टार्ट की ज़रूरत नहीं।",
    adm_ph: "विशेष पासवर्ड", adm_new_ph: "नया विशेष पासवर्ड", adm_set: "विशेष पासवर्ड सेट है ✓",
    adm_notset: "अभी कोई विशेष पासवर्ड नहीं — नीचे सेट करें", adm_hint: "ऊपर विशेष पासवर्ड एक बार भरें, फिर बदलें / हटाएँ बटन उपयोग करें। हर बदलाव ऑडिट में दर्ज होता है।",
    btn_set_pw: "सेट / बदलें", t_pw_set: "विशेष पासवर्ड सहेजा गया", err_pw_len: "कम से कम 8 अक्षर रखें",
    h_add_user: "सदस्य / प्रतिनिधि जोड़ें", h_edit_user: "बदलें: ", btn_save_user: "+ जोड़ें", btn_save_changes: "बदलाव सहेजें", btn_cancel: "रद्द करें",
    lbl_role: "भूमिका", t_user_added: " जोड़ा गया — पासवर्ड सर्वर पर सहेजा गया", t_user_updated: "अद्यतन हुआ",
    btn_edit: "बदलें", btn_remove: "हटाएँ", confirm_remove: "हटाएँ: ", confirm_act: "यह गतिविधि और उसका उपस्थिति रजिस्टर हटाएँ?", confirm_area: "यह खाली क्षेत्र हटाएँ?",
    t_removed: "हटाया गया", t_enter_pw: "पहले विशेष पासवर्ड भरें",
    h_users: "लोग", h_areas: "क्षेत्र", area_ph: "नए क्षेत्र का नाम", btn_add_area: "+ क्षेत्र जोड़ें", t_area_added: "क्षेत्र जोड़ा गया",
    h_acts: "गतिविधियाँ (बैठकें व भ्रमण)", h_anns: "घोषणाएँ",
  },
};
const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;
const ERR_HI = {"Invalid mobile number or password": "मोबाइल नंबर या पासवर्ड गलत है",
  "Too many attempts. Try again in 5 minutes.": "बहुत अधिक प्रयास — 5 मिनट बाद पुनः प्रयास करें।",
  "Please log in": "कृपया लॉग इन करें", "You do not have permission for this action": "आपको इस क्रिया की अनुमति नहीं है",
  "Members cannot fill attendance": "सदस्य उपस्थिति नहीं भर सकते",
  "Only the Secretary can add members": "केवल सचिव सदस्य जोड़ सकते हैं",
  "Name and 10-digit mobile required": "नाम और 10 अंकों का मोबाइल आवश्यक है",
  "Register is locked. Ask the Secretary to unlock.": "रजिस्टर लॉक है — अनलॉक के लिए सचिव से कहें",
  "Reason required for excused": "छूट के लिए कारण आवश्यक है",
  "Current password wrong or new password under 10 characters": "वर्तमान पासवर्ड गलत या नया पासवर्ड 10 अक्षरों से कम है",
  "Only Secretary and Area Representatives can post": "केवल सचिव व क्षेत्र प्रतिनिधि ही पोस्ट कर सकते हैं",
  "Area Representatives may post only to their area(s)": "क्षेत्र प्रतिनिधि केवल अपने क्षेत्र में पोस्ट कर सकते हैं",
  "Church-wide announcements require the Secretary": "पूरे चर्च की घोषणा केवल सचिव कर सकते हैं",
  "Second-person countersignature required": "दूसरे व्यक्ति की पुष्टि आवश्यक है",
  "Cross-origin request blocked": "सुरक्षा: बाहरी अनुरोध रोका गया",
  "Set the special password in Data Manager first": "पहले डेटा प्रबंधन में विशेष पासवर्ड सेट करें",
  "Incorrect special password": "विशेष पासवर्ड गलत है",
  "Special password must be at least 8 characters": "विशेष पासवर्ड कम से कम 8 अक्षर का होना चाहिए",
  "This mobile number is already registered": "यह मोबाइल नंबर पहले से दर्ज है",
  "Area is in use — move/remove its members, reps and activities first": "क्षेत्र उपयोग में है — पहले उसके सदस्य/गतिविधियाँ हटाएँ या बदलें",
  "You cannot remove your own account": "अपना खाता स्वयं नहीं हटा सकते",
  "This area already exists": "यह क्षेत्र पहले से है",
  "Area name required": "क्षेत्र का नाम आवश्यक है"};
const terr = m => (S.lang === "hi" && ERR_HI[m]) || m;
const LOC = () => S.lang === "hi" ? "hi-IN" : "en-IN";
function setLang(l) { S.lang = l; try { localStorage.setItem("ww_lang", l); } catch {} }

function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") e.className = v;
    else if (k === "on") for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn);
    else if (k === "val") e.value = v;
    else if (v != null && v !== false) e.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false)
    e.append(typeof kid === "object" ? kid : document.createTextNode(String(kid)));
  return e;
}
let TOKEN = null;
try { TOKEN = sessionStorage.getItem("ww_token"); } catch {}
function setToken(t) {
  TOKEN = t;
  try { t ? sessionStorage.setItem("ww_token", t) : sessionStorage.removeItem("ww_token"); } catch {}
}
async function api(path, opts = {}) {
  const hd = { "X-Requested-With": "fetch" };
  if (TOKEN) { hd.Authorization = "Bearer " + TOKEN; hd["X-WW-Token"] = TOKEN; }
  if (opts.body) hd["Content-Type"] = "application/json";
  const r = await fetch(path, { credentials: "same-origin", headers: hd, ...opts });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && !path.endsWith("/login")) { S.user = null; setToken(null); location.hash = "#dashboard"; }
  if (!r.ok) throw new Error(d.error || `${t("err_req")} (${r.status})`);
  return d;
}
const toast = msg => {
  document.querySelectorAll(".toast").forEach(x => x.remove());
  document.body.append(h("div", { class: "toast" }, msg));
  setTimeout(() => document.querySelectorAll(".toast").forEach(x => x.remove()), 3200);
};
const post = (path, body) => api(path, { method: "POST", body: JSON.stringify(body) });
const roleLabel = r => { const l = t("role_" + r); return l && !l.startsWith("role_") ? l : r; };
const dt = iso => { try { return new Date(iso).toLocaleString(LOC(), { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true }); } catch { return iso; } };
const dayPart = iso => { try { const d = new Date(iso); return [d.toLocaleDateString(LOC(), { timeZone: "Asia/Kolkata", day: "2-digit" }), d.toLocaleDateString(LOC(), { timeZone: "Asia/Kolkata", month: "short" })]; } catch { return ["--", "---"]; } };
const kindIcon = k => ({ meeting: "🕊️", visitation: "🏠", event: "✨", other: "📌" })[k] || "📌";
const kindLabel = k => t("kind_" + k);
const stLabel = st => t("st_" + st) || st;
const greeting = name => {
  const n = name.replace(/^\[DEMO\]\s*/i, "").trim();
  return /^(Mrs?\.|Ms\.|Miss)\s/i.test(n) ? n.split(" ").slice(0, 2).join(" ") : n.split(" ")[0];
};
const langBtn = cls => h("button", { class: cls, title: "English / हिंदी", on: { click: async () => {
  setLang(S.lang === "en" ? "hi" : "en"); document.documentElement.lang = S.lang; await render();
} } }, S.lang === "en" ? "हिं" : "EN");

function loginView() {
  const phone = h("input", { type: "tel", id: "phone", placeholder: t("phone_ph"), autocomplete: "username", required: true });
  const pw = h("input", { type: "password", id: "pw", placeholder: t("pw_ph"), autocomplete: "current-password", required: true });
  const err = h("div");
  return h("div", { class: "login" }, h("div", { class: "login-card" }, langBtn("lang card-lang"),
    h("div", { class: "brand" }, h("div", { class: "brand-mark" }, "✝"),
      h("div", {}, h("h1", {}, "Mahila Sabha"), h("p", {}, S.cfg.church))),
    h("div", { class: "login-title" }, t("signin_title")),
    err,
    h("form", { on: { submit: async e => {
      e.preventDefault(); err.textContent = "";
      try { const d = await post("/api/login", { phone: phone.value, password: pw.value });
        S.user = d; setToken(d.token); toast(t("welcome") + d.name.split(" ")[0]);
        S.route = d.must_change ? "#password" : "#dashboard"; location.hash = S.route; await render(); }
      catch (ex) { err.className = "err"; err.textContent = terr(ex.message); }
    } } },
      h("div", { class: "field" }, h("label", {}, t("lbl_phone")), phone),
      h("div", { class: "field" }, h("label", {}, t("lbl_password")), pw),
      h("button", { class: "btn", style: "width:100%", type: "submit" }, t("btn_signin")))
  ));
}

const NAV = [
  ["dashboard", "🏠"], ["meetings", "📅"], ["notifications", "🔔"],
  ["announcements", "📢", ["secretary", "area_representative"]],
  ["directory", "👥"], ["my-attendance", "✅"],
  ["reports", "📊", ["secretary", "area_representative"]],
  ["data", "🗃️", ["secretary"]],
  ["security", "🛡️", ["secretary"]], ["password", "🔑"],
];
function navView(short = false) {
  const active = S.route.split("/")[0].replace("#", "").replace("my-attendance", "myattendance").replace("-", "");
  return NAV.filter(n => !n[2] || n[2].includes(S.user.role)).map(([id, ico]) =>
    h("button", { class: active === id.replace("-", "") ? "on" : "", on: { click: () => { location.hash = "#" + id; } } },
      h("span", { class: "ico" }, ico), !short && t("nav_" + id.replace("-", ""))));
}

async function shell() {
  const dash = await api("/api/dashboard");
  S.data = dash;
  const role = h("span", {}, roleLabel(S.user.role));
  const top = h("header", { class: "top" },
    h("h2", {}, S.user.role === "secretary" ? t("hdr_secretary") : S.user.role === "area_representative" ? t("hdr_rep") : t("hdr_member")),
    h("div", { class: "top-right" },
      langBtn("lang"),
      h("button", { class: "bell", title: t("bell"), on: { click: () => location.hash = "#notifications" } }, "🔔",
        dash.unread ? h("span", { class: "badge" }, dash.unread) : null),
      h("div", { class: "who" }, h("b", {}, S.user.name), h("span", {}, role)),
      h("div", { class: "avatar", title: S.user.name }, S.user.name.replace(/[^A-Za-z ]/g, "").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase()),
      h("button", { class: "btn sm ghost signout", title: t("signout"), on: { click: async () => {
        await post("/api/logout", {}).catch(() => {}); setToken(null);
        S.user = null; S.route = "#dashboard"; location.hash = "#dashboard"; await render();
      } } }, "↪", h("span", { class: "so-txt" }, t("signout")))));
  const side = h("aside", { class: "side" },
    h("div", { class: "brand" }, h("div", { class: "brand-mark" }, "✝"),
      h("div", {}, h("h1", {}, "Mahila Sabha"), h("p", {}, "C.C. Church · Sec-6 Bhilai"))),
    h("nav", { class: "nav" }, navView()),
    h("div", { class: "side-foot" }, S.cfg.local ? t("side_local") : t("side_member_code"), h("code", {}, S.user.member_code)));
  const wrap = h("main", { class: "wrap" });
  const app = h("div", { class: "shell" }, side, h("div", { class: "main" }, top, wrap,
    h("nav", { class: "mobile-nav" }, navView(true))));
  document.getElementById("app").replaceChildren(app);
  const view = await renderView();
  if (view) wrap.replaceChildren(view);
}

function activityCard(a, office, attId = null) {
  const [d, m] = dayPart(a.date_start);
  return h("div", { class: "item" },
    h("div", { class: "date-box" }, h("b", {}, d), h("span", {}, m)),
    h("div", { class: "item-body" },
      h("div", {}, h("span", { class: "tag " + a.kind }, kindIcon(a.kind) + " " + kindLabel(a.kind))),
      h("div", { class: "item-title" }, a.title),
      h("div", { class: "item-meta" }, h("span", {}, dt(a.date_start)), h("span", {}, a.venue),
        h("span", {}, a.area), a.locked ? h("span", {}, t("locked_tag")) : null),
      a.description ? h("div", { class: "muted", style: "margin-top:6px" }, a.description) : null),
    h("div", { class: "action" },
      office ? h("button", { class: "btn sm " + (a.locked ? "ghost" : ""), on: { click: () => location.hash = `#meetings/${a.id}/attendance` } },
        a.locked ? t("btn_viewreg") : t("btn_fill"))
        : h("button", { class: "btn sm ghost", on: { click: () => location.hash = `#meetings/${a.id}/attendance` } }, t("btn_details"))));
}

async function renderView() {
  const r = S.route.replace(/^#/, "");
  const parts = r.split("/");
  const section = parts[0];
  const office = S.user.role !== "member";
  if (section === "dashboard") return dashboardView(office);
  if (section === "meetings" && parts[2] === "attendance") return attendanceView(+parts[1]);
  if (section === "meetings") return meetingsView(office);
  if (section === "new-activity") return activityForm();
  if (section === "notifications") return notificationsView();
  if (section === "announcements") return announcementsView(office);
  if (section === "directory") return directoryView();
  if (section === "my-attendance") return myAttendanceView();
  if (section === "reports") return reportsView();
  if (section === "data") return dataView();
  if (section === "security") return securityView();
  if (section === "password") return passwordView();
  return dashboardView(office);
}

function dashboardView(office) {
  const d = S.data;
  const upcoming = d.activities.filter(a => !a.locked).slice(0, 5);
  const banner = S.user.must_change
    ? h("div", { class: "banner alert" }, t("banner_change"),
        h("button", { class: "btn sm", on: { click: () => location.hash = "#password" } }, t("btn_changenow"))) : null;
  const signin = d.last_login
    ? h("div", { class: "banner info" }, `${t("recent_signin")}${dt(d.last_login.occurred_at)} · ${d.last_login.ua.slice(0, 65)}${t("wasnt_you")}`,
        h("button", { class: "btn sm ghost", on: { click: () => location.hash = "#password" } }, t("btn_changepw"))) : null;
  return h("div", { class: "stack" },
    h("div", { class: "hero" },
      h("div", {}, h("div", { class: "eyebrow" }, t("eyebrow")),
        h("h1", {}, t("greet") + greeting(S.user.name)),
        h("p", {}, new Date().toLocaleDateString(LOC(), { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " · Mahila Sabha")),
      h("span", { class: "hero-pill" }, roleLabel(S.user.role))),
    banner, signin,
    h("div", { class: "grid cards" },
      h("div", { class: "card stat" }, h("div", { class: "num" }, d.activities.length), h("div", { class: "lbl" }, t("stat_upcoming"))),
      h("div", { class: "card stat" }, h("div", { class: "num" }, d.unread), h("div", { class: "lbl" }, t("stat_unread"))),
      office ? h("div", { class: "card stat" }, h("div", { class: "num" }, d.stats.present || 0), h("div", { class: "lbl" }, t("stat_present"))) : null),
    h("div", { class: "section-head" }, h("h3", {}, t("h_upcoming")),
      h("button", { class: "btn sm", on: { click: () => location.hash = "#meetings" } }, t("btn_viewall"))),
    upcoming.length ? h("div", { class: "stack" }, upcoming.map(a => activityCard(a, office))) : h("div", { class: "empty" }, t("empty_upcoming")),
    h("div", { class: "section-head" }, h("h3", {}, t("h_notif_latest")),
      h("button", { class: "btn sm ghost", on: { click: () => location.hash = "#notifications" } }, t("btn_all"))),
    d.notifications.length ? h("div", { class: "card stack" }, d.notifications.slice(0, 4).map(n =>
      h("div", { class: "row" }, h("div", {}, h("b", {}, n.title), h("div", { class: "muted" }, n.body)),
        h("span", { class: "small muted" }, dt(n.created_at))))) : h("div", { class: "empty" }, t("empty_notifs")));
}

async function meetingsView(office) {
  const acts = await api(`/api/activities?kind=${encodeURIComponent(S.filter)}&period=${S.period}`);
  const kinds = [["", "f_all"], ["meeting", "f_meetings"], ["visitation", "f_visit"], ["event", "f_events"], ["other", "f_other"]];
  return h("div", {},
    h("div", { class: "section-head" }, h("h3", {}, t("h_meetings")),
      office ? h("button", { class: "btn", on: { click: () => location.hash = "#new-activity" } }, t("btn_post")) : null),
    h("div", { class: "filters" },
      h("button", { class: "chip " + (S.period === "upcoming" ? "on" : ""), on: { click: () => { S.period = "upcoming"; shell(); } } }, t("f_upcoming")),
      h("button", { class: "chip " + (S.period === "past" ? "on" : ""), on: { click: () => { S.period = "past"; shell(); } } }, t("f_past")),
      h("span", { style: "width:10px" }),
      kinds.map(([k, l]) => h("button", { class: "chip " + (S.filter === k ? "on" : ""), on: { click: () => { S.filter = k; shell(); } } }, t(l)))),
    acts.length ? h("div", { class: "stack" }, acts.map(a => activityCard(a, office))) : h("div", { class: "empty" }, t("empty_none")));
}

async function attendanceView(aid) {
  const d = await api(`/api/activities/${aid}/attendance`);
  const rows = d.rows;
  const set = async (mid, status, reason = "") => {
    try {
      await post(`/api/activities/${aid}/attendance`, { marks: [{ member_id: mid, status, reason }] });
      await shell(); toast(t("t_att_saved"));
    } catch (e) { toast(terr(e.message)); }
  };
  const rowEl = r => {
    const input = h("input", { class: "reason", placeholder: t("reason_ph"), val: r.reason || "",
      style: r.status === "excused" ? "" : "display:none", disabled: d.locked,
      on: { change: e => { if (e.target.value.trim()) set(r.member_id, "excused", e.target.value); else toast(t("t_reason_req")); } } });
    return h("div", { class: "roll-row" },
      h("div", { class: "roll-name" }, h("b", {}, r.name),
        h("span", {}, `${r.member_code}${r.marked_at ? t("marked") + dt(r.marked_at) : ""}`)),
      h("div", { class: "seg" }, ["present", "absent", "excused"].map(st =>
        h("button", { class: r.status === st ? st : "", disabled: d.locked || S.user.role === "member",
          on: { click: () => { if (st === "excused") { input.style.display = ""; input.focus(); }
            else { input.style.display = "none"; set(r.member_id, st); } } } },
          stLabel(st)))),
      input);
  };
  const bulk = async () => {
    const marks = rows.filter(r => r.status === "not_marked").map(r => ({ member_id: r.member_id, status: "present" }));
    if (!marks.length) return toast(t("t_all_marked"));
    try { await post(`/api/activities/${aid}/attendance`, { marks, submit: true }); await shell(); toast(t("t_all_present")); }
    catch (e) { toast(terr(e.message)); }
  };
  const submit = async () => {
    const marks = rows.filter(r => r.status !== "not_marked").map(r => ({ member_id: r.member_id, status: r.status, reason: r.reason }));
    try { await post(`/api/activities/${aid}/attendance`, { marks, submit: true }); await shell(); toast(t("t_reg_submitted")); }
    catch (e) { toast(terr(e.message)); }
  };
  const countersign = async () => {
    try { await post(`/api/activities/${aid}/countersign`, {}); await shell(); toast(t("t_cs_locked")); }
    catch (e) { toast(terr(e.message)); }
  };
  const unlock = async () => {
    const reason = prompt(t("unlock_prompt"));
    if (!reason) return;
    try { await post(`/api/activities/${aid}/unlock`, { reason }); await shell(); toast(t("t_reg_unlocked")); }
    catch (e) { toast(terr(e.message)); }
  };
  const a = d.activity;
  return h("div", { class: "stack" },
    h("button", { class: "btn sm ghost", style: "align-self:flex-start", on: { click: () => location.hash = "#meetings" } }, t("btn_back")),
    h("div", { class: "card" },
      h("div", { class: "row" }, h("h3", {}, h("span", { class: "tag " + a.kind }, kindLabel(a.kind)), " ", a.title),
        h("span", { class: "tag" }, d.locked ? t("locked2") : t("open_tag"))),
      h("div", { class: "muted" }, `${dt(a.date_start)} · ${a.venue} · ${a.area}`),
      a.description ? h("p", { class: "muted", style: "margin-top:8px" }, a.description) : null),
    h("div", { class: "banner info" }, t("banner_roll")),
    h("div", { class: "card" },
      h("div", { class: "row" }, h("h3", {}, `${t("h_roll")} (${rows.length})`),
        !d.locked && S.user.role !== "member" ? h("div", { class: "chips" },
          h("button", { class: "btn sm ghost", on: { click: bulk } }, t("btn_allpresent")),
          h("button", { class: "btn sm", on: { click: submit } }, t("btn_submit_reg"))) : null),
      rows.length ? h("div", { class: "roll" }, rows.map(rowEl)) : h("div", { class: "empty" }, t("empty_members")),
      !d.locked && S.user.role !== "member" ? h("div", { class: "countersign-bar" },
        h("span", { class: "muted" }, t("txt_countersign")),
        h("button", { class: "btn sm gold", on: { click: countersign } }, t("btn_countersign"))) : null,
      d.locked && S.user.role === "secretary" ? h("div", { style: "margin-top:14px" },
        h("button", { class: "btn sm ghost", on: { click: unlock } }, t("btn_unlock"))) : null));
}

function activityForm() {
  const err = h("div");
  const kind = h("select", {}, ["meeting", "visitation", "event", "other"].map(k => h("option", { value: k }, kindLabel(k))));
  const title = h("input", { placeholder: t("title_ph"), required: true });
  const when = h("input", { type: "datetime-local", required: true, val: new Date(Date.now() + 86400000 + 19800000).toISOString().slice(0, 16) });
  const venue = h("input", { placeholder: t("venue_ph"), required: true });
  const audience = h("select", {},
    S.user.role === "secretary" ? [h("option", { value: "all" }, t("aud_all_church")), h("option", { value: "area" }, t("aud_area"))] :
      h("option", { value: "area" }, t("aud_my_area")));
  const area = h("select", {}, S.cfg.areas.map(a => h("option", { value: a.id }, a.name)));
  const desc = h("textarea", { rows: 3, placeholder: t("desc_ph") });
  const notes = h("textarea", { rows: 2, placeholder: t("notes_ph") });
  const quick = h("div", {}, h("small", { class: "muted" }, t("quick_lbl")),
    h("div", { class: "chips", style: "margin:6px 0 14px" }, S.cfg.visit_locations.map(loc =>
      h("button", { type: "button", class: "chip", on: { click: () => venue.value = loc } }, loc))));
  return h("div", { class: "card", style: "max-width:640px" },
    h("h3", {}, t("h_post")), h("div", { style: "height:12px" }), err,
    h("form", { on: { submit: async e => {
      e.preventDefault(); err.textContent = "";
      const body = { kind: kind.value, title: title.value, date_start: when.value + ":00+05:30",
        venue: venue.value, audience: audience.value,
        area_id: Number(area.value), description: desc.value, notes_private: notes.value };
      try { await post("/api/activities", body); location.hash = "#meetings"; toast(t("t_posted")); }
      catch (ex) { err.className = "err"; err.textContent = terr(ex.message); }
    } } },
      h("div", { class: "field" }, h("label", {}, t("lbl_type")), kind),
      h("div", { class: "field" }, h("label", {}, t("lbl_title")), title),
      h("div", { class: "field" }, h("label", {}, t("lbl_when")), when),
      h("div", { class: "field" }, h("label", {}, t("lbl_venue")), venue, quick),
      h("div", { class: "grid", style: "grid-template-columns:1fr 1fr" },
        h("div", { class: "field" }, h("label", {}, t("lbl_audience")), audience),
        audience.value === "area" ? h("div", { class: "field" }, h("label", {}, t("lbl_area")), area) : h("div")),
      h("div", { class: "field" }, h("label", {}, t("lbl_details")), desc),
      h("div", { class: "field" }, h("label", {}, t("lbl_notes")), notes),
      h("button", { class: "btn", type: "submit" }, t("btn_publish"))));
}

async function notificationsView() {
  const d = await api("/api/dashboard");
  return h("div", { class: "stack" },
    h("div", { class: "section-head" }, h("h3", {}, t("h_notif")),
      h("button", { class: "btn sm ghost", on: { click: async () => { await post("/api/notifications/read", {}); await shell(); toast(t("t_read")); } } }, t("btn_markread"))),
    d.notifications.length ? h("div", { class: "stack" }, d.notifications.map(n =>
      h("div", { class: "card" }, h("div", { class: "row" },
        h("b", {}, n.title + (n.read_at ? "" : " ●")), h("span", { class: "small muted" }, dt(n.created_at))),
        h("div", { class: "muted", style: "margin-top:4px" }, n.body)))) : h("div", { class: "empty" }, t("empty_notif2")));
}

async function announcementsView(office) {
  const rows = await api("/api/announcements");
  const err = h("div");
  const title = h("input", { placeholder: t("ann_title_ph"), required: true });
  const body = h("textarea", { rows: 3, placeholder: t("msg_ph"), required: true });
  const audience = h("select", {}, S.user.role === "secretary" ?
    [h("option", { value: "all" }, t("aud_all")), h("option", { value: "area" }, t("aud_area"))] :
    h("option", { value: "area" }, t("aud_my_area")));
  const area = h("select", {}, S.cfg.areas.map(a => h("option", { value: a.id }, a.name)));
  return h("div", { class: "stack" },
    h("div", { class: "card" }, h("h3", {}, t("h_ann")), h("div", { style: "height:12px" }), err,
      h("form", { on: { submit: async e => {
        e.preventDefault(); err.textContent = "";
        try { await post("/api/announcements", { title: title.value, body: body.value, audience: audience.value, area_id: Number(area.value) });
          title.value = ""; body.value = ""; await shell(); toast(t("t_ann")); }
        catch (ex) { err.className = "err"; err.textContent = terr(ex.message); }
      } } },
        h("div", { class: "field" }, h("label", {}, t("lbl_title")), title),
        h("div", { class: "grid", style: "grid-template-columns:1fr 1fr" },
          h("div", { class: "field" }, h("label", {}, t("lbl_audience")), audience),
          audience.value === "area" ? h("div", { class: "field" }, h("label", {}, t("lbl_area")), area) : h("div")),
        h("div", { class: "field" }, h("label", {}, t("msg_ph")), body),
        h("button", { class: "btn", type: "submit" }, t("btn_publish2")))),
    ...rows.map(a => h("div", { class: "card" }, h("b", {}, a.title), h("div", { class: "muted" }, a.body),
      h("div", { class: "small muted", style: "margin-top:6px" }, dt(a.created_at)))));
}

async function directoryView() {
  const rows = await api("/api/directory");
  return h("div", { class: "stack" },
    h("div", { class: "section-head" }, h("h3", {}, t("h_directory")), h("span", { class: "muted" }, rows.length + t("dir_count"))),
    h("div", { class: "scroll" }, h("table", {},
      h("thead", {}, h("tr", {}, [t("th_code"), t("th_name"), t("th_mobile"), t("th_role"), t("th_area"), t("th_dob")].map(x => h("th", {}, x)))),
      h("tbody", {}, rows.map(r => h("tr", {}, [r.member_code, r.name, r.phone, roleLabel(r.role), r.area, r.dob].map(x => h("td", {}, x))))))));
}

async function dataView() {
  const d = await api("/api/data");
  const admPw = h("input", { type: "password", placeholder: t("adm_ph"), autocomplete: "off", style: "max-width:260px",
    val: S.adminPw || "", on: { input: e => { S.adminPw = e.target.value; } } });
  const send = async (path, extra = {}) => {
    if (!d.admin_set) { toast(t("adm_notset")); return null; }
    if (!admPw.value) { toast(t("t_enter_pw")); admPw.focus(); return null; }
    try { return await post(path, { ...extra, admin_pw: admPw.value }); }
    catch (ex) { toast(terr(ex.message)); return null; }
  };

  // special password card
  const np = h("input", { type: "password", placeholder: t("adm_new_ph"), autocomplete: "new-password", style: "max-width:260px" });
  const admCard = h("div", { class: "card" },
    h("div", { class: "row" },
      h("div", { class: "field", style: "flex:1;min-width:200px" }, h("label", {}, t("adm_ph")), admPw),
      h("div", { class: "field", style: "flex:1;min-width:200px" }, h("label", {}, t("adm_new_ph")), np),
      h("button", { class: "btn sm", style: "align-self:flex-end", on: { click: async () => {
        if (np.value.length < 8) return toast(t("err_pw_len"));
        try { await post("/api/admin/password", { password: np.value }); np.value = ""; admPw.value = ""; await shell(); toast(t("t_pw_set")); }
        catch (ex) { toast(terr(ex.message)); }
      } } }, t("btn_set_pw"))),
    h("div", { class: "muted", style: "margin-top:6px" }, d.admin_set ? t("adm_set") : t("adm_notset"), " — ", t("adm_hint")));

  // add / edit user form
  let editId = null;
  const err = h("div", { class: "err" });
  const name = h("input", { placeholder: t("name_ph"), required: true });
  const phone = h("input", { type: "tel", placeholder: t("mob_ph"), pattern: "[0-9]{10}", required: true });
  const role = h("select", {}, [h("option", { value: "member" }, t("role_member")), h("option", { value: "area_representative" }, t("role_area_representative"))]);
  const area = h("select", {}, d.areas.map(a => h("option", { value: a.id }, a.name)));
  const formTitle = h("h3", {}, t("h_add_user"));
  const addBtn = h("button", { class: "btn sm", type: "submit" }, t("btn_save_user"));
  const cancelBtn = h("button", { class: "btn sm ghost", type: "button", style: "display:none", on: { click: () => { resetForm(); } } }, t("btn_cancel"));
  const resetForm = () => { editId = null; name.value = ""; phone.value = ""; role.value = "member"; err.textContent = "";
    formTitle.textContent = t("h_add_user"); addBtn.textContent = t("btn_save_user"); cancelBtn.style.display = "none"; };
  const userForm = h("div", { class: "card", style: "max-width:680px" }, formTitle, h("div", { style: "height:10px" }), err,
    h("form", { on: { submit: async e => {
      e.preventDefault(); err.textContent = "";
      const body = { name: name.value, phone: phone.value, role: role.value, area_id: Number(area.value) };
      const wasEdit = !!editId;
      const r = wasEdit ? await send(`/api/admin/user/${editId}/edit`, body) : await send("/api/admin/user", body);
      if (r) { resetForm(); await shell(); toast(wasEdit ? t("t_user_updated") : r.member_code + t("t_user_added")); }
    } } },
      h("div", { class: "grid", style: "grid-template-columns:1fr 1fr" },
        h("div", { class: "field" }, h("label", {}, t("th_name")), name),
        h("div", { class: "field" }, h("label", {}, t("lbl_phone")), phone)),
      h("div", { class: "grid", style: "grid-template-columns:1fr 1fr" },
        h("div", { class: "field" }, h("label", {}, t("lbl_role")), role),
        h("div", { class: "field" }, h("label", {}, t("lbl_area")), area)),
      h("div", { class: "chips" }, addBtn, cancelBtn)));

  // people table
  const userRow = r => h("tr", {},
    h("td", {}, r.member_code), h("td", {}, r.name), h("td", {}, r.phone),
    h("td", {}, roleLabel(r.role)), h("td", {}, r.area || "—"),
    h("td", {}, h("div", { class: "chips" },
      h("button", { class: "btn sm ghost", on: { click: () => {
        editId = r.id; name.value = r.name; phone.value = r.phone; role.value = r.role;
        if (r.area_id) area.value = r.area_id;
        err.textContent = ""; formTitle.textContent = t("h_edit_user") + r.name;
        addBtn.textContent = t("btn_save_changes"); cancelBtn.style.display = "";
        window.scrollTo({ top: 0, behavior: "smooth" });
      } } }, t("btn_edit")),
      h("button", { class: "btn sm ghost", style: "color:var(--bad)", on: { click: async () => {
        if (!confirm(t("confirm_remove") + r.name + "?")) return;
        const r2 = await send(`/api/admin/user/${r.id}/remove`);
        if (r2) { await shell(); toast(t("t_removed")); }
      } } }, t("btn_remove")))));
  const usersCard = h("div", { class: "card" }, h("h3", {}, t("h_users") + ` (${d.users.length})`),
    h("div", { class: "scroll", style: "margin-top:8px" }, h("table", {},
      h("thead", {}, h("tr", {}, [t("th_code"), t("th_name"), t("th_mobile"), t("th_role"), t("th_area"), ""].map(x => h("th", {}, x)))),
      h("tbody", {}, d.users.map(userRow)))));

  // areas
  const areaName = h("input", { placeholder: t("area_ph"), style: "max-width:260px" });
  const areasCard = h("div", { class: "card" }, h("h3", {}, t("h_areas")),
    h("div", { class: "chips", style: "margin:10px 0" }, d.areas.map(a =>
      h("span", { class: "chip on", style: "display:inline-flex;align-items:center;gap:7px" }, `${a.name} (${a.n})`,
        h("button", { class: "xbtn", title: t("btn_remove"), on: { click: async () => {
          if (!confirm(t("confirm_area"))) return;
          const r2 = await send(`/api/admin/area/${a.id}/remove`);
          if (r2) { await shell(); toast(t("t_removed")); }
        } } }, "✕")))),
    h("div", { class: "chips" }, areaName,
      h("button", { class: "btn sm", on: { click: async () => {
        if (!areaName.value.trim()) return toast(t("t_enter_pw"));
        const r2 = await send("/api/admin/area", { name: areaName.value });
        if (r2) { areaName.value = ""; await shell(); toast(t("t_area_added")); }
      } } }, t("btn_add_area"))));

  // activities & announcements
  const actsCard = h("div", { class: "card" }, h("h3", {}, t("h_acts")),
    h("div", { class: "stack", style: "margin-top:8px" }, d.activities.map(a2 =>
      h("div", { class: "row" }, h("span", { class: "muted" }, kindIcon(a2.kind) + " " + a2.title + " · " + dt(a2.date_start)),
        h("button", { class: "btn sm ghost", style: "color:var(--bad)", on: { click: async () => {
          if (!confirm(t("confirm_act"))) return;
          const r2 = await send(`/api/admin/activity/${a2.id}/remove`);
          if (r2) { await shell(); toast(t("t_removed")); }
        } } }, t("btn_remove"))))));
  const annCard = h("div", { class: "card" }, h("h3", {}, t("h_anns")),
    h("div", { class: "stack", style: "margin-top:8px" }, d.announcements.map(a2 =>
      h("div", { class: "row" }, h("span", { class: "muted" }, a2.title + " · " + dt(a2.created_at)),
        h("button", { class: "btn sm ghost", style: "color:var(--bad)", on: { click: async () => {
          if (!confirm(t("confirm_remove") + a2.title + "?")) return;
          const r2 = await send(`/api/admin/announcement/${a2.id}/remove`);
          if (r2) { await shell(); toast(t("t_removed")); }
        } } }, t("btn_remove"))))));

  return h("div", { class: "stack" },
    h("div", { class: "section-head" }, h("h3", {}, t("h_data")), h("span", { class: "muted" }, t("data_note"))),
    admCard, userForm, usersCard, areasCard, actsCard, annCard);
}

async function myAttendanceView() {
  const rows = await api("/api/my-attendance");
  const marked = rows.filter(r => r.status !== "not_marked");
  const pct = marked.length ? Math.round(100 * marked.filter(r => r.status === "present").length / marked.length) : 0;
  return h("div", { class: "stack" },
    h("div", { class: "grid cards" },
      h("div", { class: "card stat" }, h("div", { class: "num" }, pct + "%"), h("div", { class: "lbl" }, t("my_pct"))),
      h("div", { class: "card stat" }, h("div", { class: "num" }, marked.length), h("div", { class: "lbl" }, t("my_count")))),
    h("div", { class: "scroll" }, h("table", {},
      h("thead", {}, h("tr", {}, [t("th_activity"), t("th_type"), t("th_date"), t("th_status")].map(x => h("th", {}, x)))),
      h("tbody", {}, rows.map(r => h("tr", {}, h("td", {}, r.title), h("td", {}, kindLabel(r.kind)),
        h("td", {}, dt(r.date_start)), h("td", {}, h("span", { class: "tag " + (r.status === "present" ? "visitation" : "") }, stLabel(r.status)))))))));
}

async function reportsView() {
  const rows = await api("/api/reports");
  return h("div", { class: "stack" },
    h("div", { class: "section-head" }, h("h3", {}, t("h_reports")),
      h("span", { class: "muted" }, t("rep_note"))),
    h("div", { class: "scroll" }, h("table", {},
      h("thead", {}, h("tr", {}, [t("th_activity"), t("th_date"), t("th_present"), t("th_absent"), t("th_excused"), t("th_notmarked"), t("th_register")].map(x => h("th", {}, x)))),
      h("tbody", {}, rows.map(r => h("tr", {}, h("td", {}, r.title), h("td", {}, dt(r.date_start)),
        h("td", {}, r.counts.present || 0), h("td", {}, r.counts.absent || 0),
        h("td", {}, r.counts.excused || 0), h("td", {}, r.counts.not_marked || 0),
        h("td", {}, h("button", { class: "btn sm ghost", on: { click: () => location.hash = `#meetings/${r.id}/attendance` } }, t("btn_open")))))))));
}

async function securityView() {
  const d = await api("/api/security");
  return h("div", { class: "stack" },
    h("div", { class: "section-head" }, h("h3", {}, t("h_security")), h("span", { class: "muted" }, t("sec_only"))),
    h("div", { class: "card" }, h("h3", {}, t("h_logins")),
      h("div", { class: "scroll", style: "margin-top:8px" }, h("table", {},
        h("thead", {}, h("tr", {}, [t("th_time"), t("th_member"), "IP", t("th_result"), t("th_device")].map(x => h("th", {}, x)))),
        h("tbody", {}, d.logins.map(l => h("tr", {}, [l.occurred_at, l.name || "—", l.ip, l.result, (l.ua || "").slice(0, 55)].map(x => h("td", {}, x)))))))),
    h("div", { class: "card" }, h("h3", {}, t("h_audit")),
      h("div", { class: "scroll", style: "margin-top:8px" }, h("table", {},
        h("thead", {}, h("tr", {}, [t("th_time"), t("th_actor"), t("th_action"), t("th_target"), t("th_detail")].map(x => h("th", {}, x)))),
        h("tbody", {}, d.audit.map(a => h("tr", {}, [a.occurred_at, a.name || "—", a.action, a.target, a.detail || ""].map(x => h("td", {}, x)))))))));
}

function passwordView() {
  const err = h("div");
  const oldP = h("input", { type: "password", required: true, placeholder: t("cur_ph") });
  const newP = h("input", { type: "password", required: true, minlength: 10, placeholder: t("new_ph") });
  return h("div", { class: "card", style: "max-width:440px" },
    h("h3", {}, t("h_pw")), h("div", { style: "height:12px" }), err,
    h("form", { on: { submit: async e => {
      e.preventDefault(); err.textContent = "";
      try { await post("/api/change-password", { old: oldP.value, new: newP.value }); S.user.must_change = false; await shell(); toast(t("t_pw_updated")); }
      catch (ex) { err.className = "err"; err.textContent = terr(ex.message); }
    } } },
      h("div", { class: "field" }, h("label", {}, t("cur_ph")), oldP),
      h("div", { class: "field" }, h("label", {}, t("lbl_newpw")), newP),
      h("button", { class: "btn", type: "submit" }, t("btn_update_pw"))));
}

async function render() {
  document.documentElement.lang = S.lang;
  location.hash = location.hash || "#dashboard";
  S.route = location.hash;
  if (!S.user) {
    const me = await api("/api/session").catch(() => ({ user: null }));
    if (me.user) S.user = me.user;
  }
  if (!S.user) { document.getElementById("app").replaceChildren(loginView()); return; }
  if (S.user.must_change && S.route !== "#password") { location.hash = "#password"; return; }
  await shell();
}
addEventListener("hashchange", render);
api("/api/config").then(c => { S.cfg = c; render(); });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
