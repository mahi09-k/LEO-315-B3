/* =========================================
   LEO CLUB OF CUMILLA VICTORIANS
   Shared Portal Store (localStorage)
   ========================================= */

const LEO_STORE = {
  KEYS: {
    MEMBERS: 'leo_cv_members',
    SESSION_MEMBER: 'leo_cv_session_member',
    SESSION_ADMIN: 'leo_cv_session_admin',
    ADMINS: 'leo_cv_admins',
    ANNOUNCEMENTS: 'leo_cv_announcements',
    EVENTS: 'leo_cv_events',
    ACTIVITIES: 'leo_cv_activities',
    VOLUNTEERS: 'leo_cv_volunteers',
    ATTENDANCE: 'leo_cv_attendance',
    CLOUD_URL: 'leo_cv_cloud_url'
  },

  DEFAULT_EVENTS: [
    { id: 'evt-1', title: 'Digital Safety & Awareness Campaign', date: 'Oct 29, 2026', time: 'October Service Week', location: 'Comilla Victoria Collegiate School', category: 'Digital Safety', hours: 4 },
    { id: 'evt-2', title: 'Children’s Cancer Awareness Program', date: 'Oct 28, 2026', time: 'October Service Week', location: 'Bakhrabad Gas Adarsha Bidyalaya', category: 'Health & Awareness', hours: 4 },
    { id: 'evt-3', title: 'Education Materials Distribution', date: 'Oct 28, 2026', time: 'October Service Week', location: 'Bakhrabad Gas Adarsha Bidyalaya', category: 'Education', hours: 3 },
    { id: 'evt-4', title: 'Tree Plantation & Tree Distribution Program', date: 'Oct 27, 2026', time: 'October Service Week', location: 'Comilla Victoria Collegiate School', category: 'Environment', hours: 3 },
    { id: 'evt-5', title: 'Leo Youth Knowledge Quest 2026', date: 'Sep 20, 2026', time: 'Grand Award Ceremony', location: 'Bakhrabad Gas Adarsha Bidyalaya', category: 'Youth Competition', hours: 6 },
    { id: 'evt-6', title: '1st Regular Monthly Meeting & New Member Induction (2026–27)', date: 'Leoistic Year 2026–27', time: 'Monthly Meeting', location: 'Leo Club of Cumilla Victorians', category: 'Leadership', hours: 3 }
  ],

  DEFAULT_ANNOUNCEMENTS: [
    { id: 'ann-1', title: '🔥 Membership Drive Now Open! Be a Leo – Be Victorians (Age 18–28)', category: 'Membership', priority: 'Urgent', postedBy: 'Administrator', date: '2026–27', message: 'Residents of Cumilla/Dhaka aged 18–28 are invited to join! Contact WhatsApp: 01626629696 or register via the Member Portal.' },
    { id: 'ann-2', title: 'October Service Week 2026 — 4 School Programs Completed Across Cumilla', category: 'Service Week', priority: 'Normal', postedBy: 'Moderator', date: 'Oct 29, 2026', message: 'Tree Plantation (Oct 27), Children’s Cancer Awareness & Education Materials Distribution (Oct 28), and Digital Safety Campaign (Oct 29).' }
  ],

  DEFAULT_ADMINS: [
    { email: 'kayumvexa@gmail.com', password: 'Kayum@0907@#', name: 'Abdul Kayum Sarker', role: 'Administrator' },
    { email: 'sbksiam72@gmail.com', password: 'TalhaSBK72', name: 'Leo Md. Abu Talha Sheyam', role: 'Moderator' }
  ],

  getAdmins() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.KEYS.ADMINS));
      if (saved && saved.length) {
        const hasOldOnly = saved.every(a =>
          a.email === 'leoclubofcumillavictorians@gmail.com' || a.email === 'leoclubofcumillavictorians25@gmail.com'
        );
        if (!hasOldOnly) {
          return saved.map(a => a.email && a.email.toLowerCase() === 'sbksiam72@gmail.com' ? { ...a, name: 'Leo Md. Abu Talha Sheyam' } : a);
        }
        localStorage.setItem(this.KEYS.ADMINS, JSON.stringify(this.DEFAULT_ADMINS));
      }
      return [...this.DEFAULT_ADMINS];
    } catch { return [...this.DEFAULT_ADMINS]; }
  },

  saveAdmins(admins) {
    localStorage.setItem(this.KEYS.ADMINS, JSON.stringify(admins));
  },

  addAdmin(data) {
    const current = this.getCurrentAdmin();
    if (!current || current.role !== 'Administrator') {
      return { ok: false, error: 'Unauthorized: Only a signed-in Administrator can assign new Gmail accounts.' };
    }
    const email = (data.email || '').trim().toLowerCase();
    if (!email.endsWith('@gmail.com')) {
      return { ok: false, error: 'Please enter a valid personal Gmail address (@gmail.com).' };
    }
    const admins = this.getAdmins();
    const existingIdx = admins.findIndex(a => a.email.toLowerCase() === email);
    const entry = {
      email,
      password: data.password,
      name: (data.name || email.split('@')[0]).trim(),
      role: data.role || 'Moderator'
    };
    if (existingIdx >= 0) admins[existingIdx] = entry;
    else admins.push(entry);
    this.saveAdmins(admins);
    return { ok: true, admin: entry };
  },

  removeAdmin(email) {
    const current = this.getCurrentAdmin();
    if (!current || current.role !== 'Administrator') return this.getAdmins();
    const admins = this.getAdmins().filter(a => a.email.toLowerCase() !== email.toLowerCase());
    if (admins.length) this.saveAdmins(admins);
    return admins;
  },

  loginAdmin(email, password, selectedRole) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const admin = this.getAdmins().find(a => a.email.toLowerCase() === cleanEmail && a.password === password);
    if (!admin) {
      return { ok: false, error: 'Invalid personal Gmail or password. Assign your Gmail below if you have not added it yet.' };
    }
    const session = { ...admin, activeRole: selectedRole || admin.role };
    localStorage.setItem(this.KEYS.SESSION_ADMIN, JSON.stringify(session));
    return { ok: true, admin: session };
  },

  loginAdminWithGoogle(email, phone, selectedRole) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const admin = this.getAdmins().find(a => a.email.toLowerCase() === cleanEmail);
    if (!admin) {
      return { ok: false, error: 'This Gmail address is not authorized as an Administrator or Moderator.' };
    }
    const session = {
      ...admin,
      activeRole: selectedRole || admin.role,
      verifiedPhone: phone || '',
      googleVerified: true
    };
    localStorage.setItem(this.KEYS.SESSION_ADMIN, JSON.stringify(session));
    return { ok: true, admin: session };
  },

  getCurrentAdmin() {
    try { return JSON.parse(localStorage.getItem(this.KEYS.SESSION_ADMIN)); }
    catch { return null; }
  },

  logoutAdmin() {
    localStorage.removeItem(this.KEYS.SESSION_ADMIN);
  },

  DEFAULT_MEMBERS: [
    { memberId: 'LEO-CV-2026-001', firstName: 'Lion Md. Saki', lastName: 'Kaosar', email: 'sakikaosar@leocumillavictorians.org', mobile: '01786468983', institution: 'Lions Club of Chandpur Rupali', area: 'Cumilla', role: 'Club Advisor', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-002', firstName: 'Leo Md. Saikat Hassan', lastName: 'Hredoy', email: 'saikat@leocumillavictorians.org', mobile: '01786468983', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Club Director', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-003', firstName: 'Leo Md. Abu Talha', lastName: 'Sheyam', email: 'sbksiam72@gmail.com', mobile: '01626629696', institution: 'CCN University of Science & Technology', area: 'Kotbari (CoU / CCNUST)', role: 'President', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-004', firstName: 'Leo Abu Sayed Mohammad', lastName: 'Nayeem', email: 'nayeem@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Immediate Past President (IPP)', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-005', firstName: 'Leo Sakibul', lastName: 'Hasan', email: 'sakibul@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Vice President', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-006', firstName: 'Leo N.M. Rafiul Awal', lastName: 'Chowdhury', email: 'rafiul@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Vice President', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-007', firstName: 'Leo Md. Tanvir', lastName: 'Mustakin', email: 'tanvir@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Secretary', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-008', firstName: 'Leo Sajjadul Islam', lastName: 'Samir', email: 'sajjadul@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Treasurer', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-009', firstName: 'Leo Mohai Bin Safi', lastName: 'Fahim', email: 'fahim@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Advisor To The Club President', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-010', firstName: 'Leo Juboraj', lastName: 'Bhowmik', email: 'juboraj@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Advisor To The Club President', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-011', firstName: 'Leo Baized Sarker', lastName: 'Mehedi', email: 'baized@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Joint Secretary', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-012', firstName: 'Leo Taybul', lastName: 'Muttakim', email: 'taybul@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Joint Secretary', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-013', firstName: 'Leo Atikur Rahman', lastName: 'Sagar', email: 'atikur@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Membership Chairperson', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-014', firstName: 'Leo Sujon', lastName: 'Miah', email: 'sujon@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'President’s Special Aid', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-015', firstName: 'Leo Abu Bakar', lastName: 'Siddique', email: 'abubakar@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'President’s Special Aid', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-016', firstName: 'Leo Jabir Bin', lastName: 'Momin', email: 'jabir@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'President’s Special Aid', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-017', firstName: 'Leo Khadiza Yeasmin', lastName: 'Neama', email: 'khadiza@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Joint Treasurer', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-018', firstName: 'Leo Faiyaz', lastName: 'Siddique', email: 'faiyaz@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Tamer', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-019', firstName: 'Leo Md Foysal', lastName: 'Hossain', email: 'foysal@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Tail Twister', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-020', firstName: 'Leo Moriom Alam', lastName: 'Adrita', email: 'adrita@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Program Co-ordinator', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-021', firstName: 'Leo Amena Akther', lastName: 'Sorna', email: 'sorna@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Sister Leo Co-ordinator', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] },
    { memberId: 'LEO-CV-2026-022', firstName: 'Leo Jannatul Ferdous', lastName: 'Elma', email: 'elma@leocumillavictorians.org', mobile: '—', institution: 'Leo Club of Cumilla Victorians', area: 'Cumilla', role: 'Cultural Co-ordinator', status: 'Active', joinedDate: 'Jul 03, 2026', registeredEvents: [] }
  ],

  getMembers() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.KEYS.MEMBERS));
      if (!saved || !saved.length) {
        localStorage.setItem(this.KEYS.MEMBERS, JSON.stringify(this.DEFAULT_MEMBERS));
        return [...this.DEFAULT_MEMBERS];
      }
      return saved;
    } catch { return [...this.DEFAULT_MEMBERS]; }
  },

  saveMembers(members) {
    localStorage.setItem(this.KEYS.MEMBERS, JSON.stringify(members));
    this.pushMembersToCloud(members);
  },

  getCloudUrl() {
    const cfg = (typeof window !== 'undefined' && window.LEO_SYNC_CONFIG && window.LEO_SYNC_CONFIG.cloudUrl) || '';
    const saved = localStorage.getItem(this.KEYS.CLOUD_URL) || '';
    return (saved || cfg).trim().replace(/\/+$/, '');
  },

  setCloudUrl(url) {
    const clean = (url || '').trim().replace(/\/+$/, '');
    if (clean) localStorage.setItem(this.KEYS.CLOUD_URL, clean);
    else localStorage.removeItem(this.KEYS.CLOUD_URL);
    return clean;
  },

  async pushMembersToCloud(members) {
    const base = this.getCloudUrl();
    if (!base) return false;
    try {
      await fetch(`${base}/leo_cv_members.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(members)
      });
      return true;
    } catch { return false; }
  },

  async pullMembersFromCloud() {
    const base = this.getCloudUrl();
    if (!base) return { ok: false, reason: 'no_url' };
    try {
      const res = await fetch(`${base}/leo_cv_members.json`);
      if (!res.ok) return { ok: false, reason: 'http_' + res.status };
      const remote = await res.json();
      if (Array.isArray(remote) && remote.length) {
        const local = this.getMembers();
        const byEmail = new Map(local.map(m => [m.email.toLowerCase(), m]));
        remote.forEach(rm => {
          if (rm && rm.email) {
            const key = rm.email.toLowerCase();
            if (!byEmail.has(key)) byEmail.set(key, rm);
          }
        });
        const merged = Array.from(byEmail.values());
        localStorage.setItem(this.KEYS.MEMBERS, JSON.stringify(merged));
        return { ok: true, members: merged };
      }
      return { ok: true, members: this.getMembers() };
    } catch { return { ok: false, reason: 'network' }; }
  },

  encodeApplicationToken(member) {
    const payload = {
      memberId: member.memberId,
      firstName: member.firstName,
      lastName: member.lastName,
      email: member.email,
      mobile: member.mobile || '',
      dob: member.dob || '',
      institution: member.institution || '',
      area: member.area || 'Cumilla',
      reason: member.reason || '',
      joinedDate: member.joinedDate || ''
    };
    return 'LEOAPP:' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  },

  importApplicationToken(rawInput) {
    const text = (rawInput || '').trim();
    const match = text.match(/LEOAPP:([A-Za-z0-9+/=]+)/);
    if (!match) return { ok: false, error: 'Invalid request code. Make sure it starts with LEOAPP:...' };
    try {
      const data = JSON.parse(decodeURIComponent(escape(atob(match[1]))));
      if (!data.email || !data.firstName) return { ok: false, error: 'Incomplete application data.' };
      const members = this.getMembers();
      const idx = members.findIndex(m => m.email.toLowerCase() === data.email.toLowerCase());
      if (idx >= 0) {
        return { ok: false, error: `${data.firstName} ${data.lastName} (${data.email}) is already in the list (${members[idx].status}).` };
      }
      const seq = String(members.length + 1).padStart(3, '0');
      const member = {
        memberId: data.memberId || `LEO-CV-2026-${seq}`,
        firstName: data.firstName,
        lastName: data.lastName || '',
        email: data.email.toLowerCase(),
        mobile: data.mobile || '—',
        dob: data.dob || '',
        institution: data.institution || 'Cumilla',
        area: data.area || 'Cumilla',
        password: '',
        reason: data.reason || '',
        role: 'Leo Member',
        status: 'Pending Approval',
        joinedDate: data.joinedDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        registeredEvents: []
      };
      members.push(member);
      this.saveMembers(members);
      return { ok: true, member };
    } catch {
      return { ok: false, error: 'Could not decode application code. Please check the pasted text.' };
    }
  },

  registerMember(data) {
    const members = this.getMembers();
    const exists = members.some(m => m.email.toLowerCase() === data.email.toLowerCase());
    if (exists) {
      return { ok: false, error: 'An account with this email address is already registered. Please log in instead.' };
    }
    const seq = String(members.length + 1).padStart(3, '0');
    const member = {
      memberId: `LEO-CV-2026-${seq}`,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim().toLowerCase(),
      mobile: data.mobile.trim(),
      dob: data.dob,
      institution: data.institution.trim(),
      area: data.area,
      password: data.password,
      reason: (data.reason || '').trim(),
      role: 'Leo Member',
      status: 'Pending Approval',
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      registeredEvents: []
    };
    members.push(member);
    this.saveMembers(members);
    return { ok: true, member };
  },

  loginMember(identifier, password) {
    const idClean = identifier.trim().toLowerCase();
    const members = this.getMembers();
    const found = members.find(m =>
      (m.email.toLowerCase() === idClean || m.memberId.toLowerCase() === idClean) && m.password === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid Email/Member ID or password. Please check your registered credentials.' };
    }
    if (found.status === 'Pending Approval') {
      return {
        ok: false,
        pending: true,
        member: found,
        error: '⏳ Your membership request is still <strong>Pending Approval</strong>. You cannot access your account until an Administrator or Moderator approves your request.'
      };
    }
    if (found.status !== 'Active') {
      return {
        ok: false,
        declined: true,
        error: `❌ Account access denied (Status: <strong>${found.status}</strong>). Please contact the club Administrator or Moderator.`
      };
    }
    localStorage.setItem(this.KEYS.SESSION_MEMBER, found.memberId);
    return { ok: true, member: found };
  },

  loginWithGoogleVerified({ email, mobile, firstName, lastName }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanMobile = (mobile || '').trim();
    const members = this.getMembers();
    const idx = members.findIndex(m => m.email.toLowerCase() === cleanEmail);

    if (idx >= 0) {
      members[idx] = {
        ...members[idx],
        mobile: cleanMobile || members[idx].mobile,
        googleVerified: true,
        gmailOtpVerified: true,
        phoneOtpVerified: true,
        verifiedAt: new Date().toISOString()
      };
      this.saveMembers(members);
      if (members[idx].status !== 'Active') {
        return {
          ok: false,
          pending: members[idx].status === 'Pending Approval',
          member: members[idx],
          isNew: false,
          error: members[idx].status === 'Pending Approval'
            ? '⏳ Your joining request is still <strong>Pending Approval</strong>. You cannot access your account until an Administrator or Moderator approves it.'
            : `❌ Account access denied (Status: <strong>${members[idx].status}</strong>).`
        };
      }
      localStorage.setItem(this.KEYS.SESSION_MEMBER, members[idx].memberId);
      return { ok: true, member: members[idx], isNew: false };
    }

    const seq = String(members.length + 1).padStart(3, '0');
    const nameParts = (firstName || cleanEmail.split('@')[0]).trim().split(/\s+/);
    const fName = nameParts[0] || 'Leo';
    const lName = (lastName || nameParts.slice(1).join(' ') || 'Member').trim();
    const newMember = {
      memberId: `LEO-CV-2026-${seq}`,
      firstName: fName,
      lastName: lName,
      email: cleanEmail,
      mobile: cleanMobile,
      dob: '',
      institution: 'Cumilla, Bangladesh',
      area: 'Cumilla',
      password: '',
      reason: 'Signed in via Google with Gmail & Phone OTP verification',
      role: 'Applicant',
      status: 'Pending Approval',
      googleVerified: true,
      gmailOtpVerified: true,
      phoneOtpVerified: true,
      verifiedAt: new Date().toISOString(),
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      registeredEvents: []
    };
    members.push(newMember);
    this.saveMembers(members);
    return {
      ok: false,
      pending: true,
      member: newMember,
      isNew: true,
      error: `⏳ Joining request submitted! Your Leo Member ID is <strong>${newMember.memberId}</strong> (Status: <strong>Pending Approval</strong>). You cannot access your account until the Administrator or Moderator approves your request.`
    };
  },

  getCurrentMember() {
    const id = localStorage.getItem(this.KEYS.SESSION_MEMBER);
    if (!id) return null;
    const found = this.getMembers().find(m => m.memberId === id) || null;
    if (!found || found.status !== 'Active') {
      localStorage.removeItem(this.KEYS.SESSION_MEMBER);
      return null;
    }
    return found;
  },

  updateMember(memberId, updates) {
    const members = this.getMembers();
    const idx = members.findIndex(m => m.memberId === memberId);
    if (idx === -1) return null;
    members[idx] = { ...members[idx], ...updates };
    this.saveMembers(members);
    return members[idx];
  },

  logoutMember() {
    localStorage.removeItem(this.KEYS.SESSION_MEMBER);
  },

  getCustomActivities() {
    try { return JSON.parse(localStorage.getItem(this.KEYS.ACTIVITIES)) || {}; }
    catch { return {}; }
  },

  saveCustomActivity(id, activityObj) {
    const all = this.getCustomActivities();
    const actId = id || ('act-' + Date.now());
    all[actId] = { ...activityObj, id: actId, isCustom: true };
    localStorage.setItem(this.KEYS.ACTIVITIES, JSON.stringify(all));
    return all[actId];
  },

  deleteCustomActivity(id) {
    const all = this.getCustomActivities();
    delete all[id];
    localStorage.setItem(this.KEYS.ACTIVITIES, JSON.stringify(all));
    return all;
  },

  getEvents() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.KEYS.EVENTS));
      return saved && saved.length ? saved : this.DEFAULT_EVENTS;
    } catch { return this.DEFAULT_EVENTS; }
  },

  getAnnouncements() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.KEYS.ANNOUNCEMENTS));
      return saved && saved.length ? saved : this.DEFAULT_ANNOUNCEMENTS;
    } catch { return this.DEFAULT_ANNOUNCEMENTS; }
  },

  addAnnouncement(ann) {
    const list = this.getAnnouncements();
    list.unshift({
      id: 'ann-' + Date.now(),
      title: ann.title,
      category: ann.category,
      priority: ann.priority,
      postedBy: ann.postedBy || 'Administrator',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      message: ann.message
    });
    localStorage.setItem(this.KEYS.ANNOUNCEMENTS, JSON.stringify(list));
    return list;
  },

  deleteAnnouncement(id) {
    const list = this.getAnnouncements().filter(a => a.id !== id);
    localStorage.setItem(this.KEYS.ANNOUNCEMENTS, JSON.stringify(list));
    return list;
  },

  getVolunteers() {
    try { return JSON.parse(localStorage.getItem(this.KEYS.VOLUNTEERS)) || []; }
    catch { return []; }
  },

  addVolunteer(v) {
    const list = this.getVolunteers();
    list.unshift({ id: 'vol-' + Date.now(), ...v, status: 'Assigned' });
    localStorage.setItem(this.KEYS.VOLUNTEERS, JSON.stringify(list));
    return list;
  },

  toggleVolunteerStatus(id) {
    const list = this.getVolunteers().map(v => v.id === id ? { ...v, status: v.status === 'Completed' ? 'Assigned' : 'Completed' } : v);
    localStorage.setItem(this.KEYS.VOLUNTEERS, JSON.stringify(list));
    return list;
  },

  deleteVolunteer(id) {
    const list = this.getVolunteers().filter(v => v.id !== id);
    localStorage.setItem(this.KEYS.VOLUNTEERS, JSON.stringify(list));
    return list;
  },

  getAttendance() {
    try { return JSON.parse(localStorage.getItem(this.KEYS.ATTENDANCE)) || []; }
    catch { return []; }
  },

  saveAttendanceSession(session) {
    const list = this.getAttendance();
    list.unshift({ id: 'att-' + Date.now(), ...session });
    localStorage.setItem(this.KEYS.ATTENDANCE, JSON.stringify(list));
    return list;
  }
};
