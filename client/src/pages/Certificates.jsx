import { useState, useEffect } from 'react';
import { FileText, Download, CheckCircle, QrCode, Plus, X, Loader2, Search, Trash2 } from 'lucide-react';

import { QRCodeCanvas } from 'qrcode.react';

const Certificates = () => {
    const [requests, setRequests] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [showQR, setShowQR] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [issuing, setIssuing] = useState(false);
    const [formData, setFormData] = useState({
        student_name: '',
        user_email: '',
        type: 'Bonafide Certificate',
        admission_no: '',
        course: '',
        semester: '',
        academic_year: '',
        dob: '',
        purpose: '',
        course_code: '',
        duration: '',
        period: '',
        grade: ''
    });


    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('http://localhost:5000/api/certificates');
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch certificates');
            }
            
            setRequests(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching certificates:', error);
            setError(error.message);
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    const handleIssue = async (e) => {
        e.preventDefault();
        try {
            setIssuing(true);
            const response = await fetch('http://localhost:5000/api/certificates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const newCert = await response.json();
            
            if (!response.ok) {
                throw new Error(newCert.error || 'Failed to issue certificate');
            }
            
            setRequests(prev => [newCert, ...prev]);
            setError(null); // Clear any previous fetch errors
            setShowModal(false);
            setFormData({ student_name: '', user_email: '', type: 'Bonafide Certificate' });

        } catch (error) {
            alert(error.message);
        } finally {
            setIssuing(false);
        }
    };


    const handleApprove = async (id) => {
        try {
            const response = await fetch(`http://localhost:5000/api/certificates/${id}/approve`, {
                method: 'POST'
            });
            const updated = await response.json();
            setRequests(requests.map(r => r.id === id ? updated : r));
        } catch (error) {
            alert('Approval failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this certificate? This action cannot be undone.')) return;
        try {
            const response = await fetch(`http://localhost:5000/api/certificates/${id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                setRequests(requests.filter(r => r.id !== id));
            } else {
                const data = await response.json();
                throw new Error(data.error || 'Delete failed');
            }
        } catch (error) {
            alert(error.message);
        }
    };


    const handleDownload = (cert) => {
        const printWindow = window.open('', '_blank');
        
        const formatDate = (dateStr) => {
            if (!dateStr) return '---';
            return new Date(dateStr).toISOString().split('T')[0];
        };

        const formattedDate = formatDate(cert.request_date);
        
        let template = '';
        
        if (cert.type === 'Bonafide Certificate') {
            template = `
                <html>
                    <head>
                        <title>Bonafide Certificate - ${cert.student_name}</title>
                        <style>
                            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Inter:wght@400;500;600;700&display=swap');
                            
                            * { margin: 0; padding: 0; box-sizing: border-box; }
                            body { font-family: 'Times New Roman', serif; background: white; padding: 20px; }
                            
                            .certificate-container {
                                background: white;
                                width: 100%;
                                max-width: 850px;
                                margin: 0 auto;
                                padding: 40px;
                                border: 12px solid #1a1a5e;
                                position: relative;
                                min-height: 100vh;
                            }
                            
                            .certificate-container::before {
                                content: '';
                                position: absolute;
                                top: 15px;
                                left: 15px;
                                right: 15px;
                                bottom: 15px;
                                border: 2px solid #d4af37;
                                pointer-events: none;
                            }
                            
                            .header { text-align: center; margin-bottom: 25px; }
                            .logo { 
                                width: 90px; height: 90px; margin: 0 auto 10px; 
                                display: block;
                                object-fit: contain;
                            }
                            .college-name { font-size: 24px; font-weight: bold; color: #1a1a5e; margin-bottom: 2px; }
                            .college-details { font-size: 13px; color: #555; margin-bottom: 2px; }
                            
                            .ref-line { display: flex; justify-content: space-between; margin: 20px 0; font-size: 14px; }
                            
                            .certificate-title {
                                font-size: 28px; font-weight: bold; color: #1a1a5e;
                                text-decoration: underline; margin: 25px 0;
                                text-align: center; letter-spacing: 2px;
                            }
                            
                            .content { line-height: 1.8; font-size: 17px; text-align: justify; margin: 25px 0; color: #333; }
                            
                            .student-info { margin: 20px 0; padding-left: 20px; }
                            .info-row { display: flex; margin: 12px 0; }
                            .info-label { font-weight: bold; width: 160px; }
                            .info-value { flex: 1; border-bottom: 1px dotted #666; padding-bottom: 2px; }
                            
                            .footer { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; }
                            .date-section { text-align: left; }
                            .signature-section { text-align: center; }
                            .signature-line { border-top: 1.5px solid #333; width: 180px; margin-top: 40px; padding-top: 8px; font-weight: bold; }
                            
                            .seal-area { margin-top: 15px; display: flex; flex-direction: column; align-items: flex-start; }
                            .seal {
                                width: 90px; height: 90px; border: 2px solid #1a1a5e; border-radius: 50%;
                                display: flex; align-items: center; justify-content: center;
                                font-size: 11px; color: #1a1a5e; font-weight: bold; text-align: center;
                                opacity: 0.6;
                            }
                            
                            @media print {
                                body { padding: 0; }
                                .certificate-container { border-width: 15px; }
                            }
                        </style>
                    </head>
                    <body>
                        <div class="certificate-container">
                            <div class="header">
                                <img src="/college_logo.png" alt="College Logo" class="logo" />
                                <div class="college-name">COLLEGE OF ENGINEERING KARUNAGAPPALLY</div>
                                <div class="college-details">Affiliated to APJ Abdul Kalam Technological University</div>
                                <div class="college-details">Karunagappally, Kollam - 690 518, Kerala</div>
                                <div class="college-details">Phone: 0476-2622302 | Email: principal@cek.ac.in</div>
                            </div>
                            
                            <div class="ref-line">
                                <div><strong>Ref No:</strong> CEK/CERT/${cert.qr_code_data || '2024/---'}</div>
                                <div><strong>Date:</strong> ${formattedDate}</div>
                            </div>
                            
                            <div class="certificate-title">BONAFIDE CERTIFICATE</div>
                            
                            <div class="content">
                                <p>This is to certify that</p>
                            </div>
                            
                            <div class="student-info">
                                <div class="info-row">
                                    <span class="info-label">Name:</span>
                                    <span class="info-value"><strong>${cert.student_name.toUpperCase()}</strong></span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Admission No:</span>
                                    <span class="info-value">${cert.admission_no || '---'}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Branch/Course:</span>
                                    <span class="info-value">${cert.course || '---'}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Year/Semester:</span>
                                    <span class="info-value">${cert.semester || '---'}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Academic Year:</span>
                                    <span class="info-value">${cert.academic_year || '---'}</span>
                                </div>
                            </div>
                            
                            <div class="content">
                                <p>is a bonafide student of this institution pursuing undergraduate/postgraduate degree in the above-mentioned branch. His/Her conduct and character are good.</p>
                                <p style="margin-top: 15px;">This certificate is issued on his/her request for <strong>${cert.purpose || 'Official Use'}</strong>.</p>
                            </div>
                            
                            <div class="footer">
                                <div class="date-section">
                                    <div class="seal-area">
                                        <div class="seal">COLLEGE<br>SEAL</div>
                                        <p style="font-size: 10px; margin-top: 5px; color: #888;">Verification ID: ${cert.qr_code_data}</p>
                                    </div>
                                </div>
                                <div class="signature-section">
                                    <div class="signature-line">Principal</div>
                                </div>
                            </div>
                        </div>
                    </body>
                </html>
            `;
        } else if (cert.type === 'Course Completion Certificate') {
            template = `
                <html>
                    <head>
                        <title>Course Completion Certificate - ${cert.student_name}</title>
                        <style>
                            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&display=swap');
                            * { margin: 0; padding: 0; box-sizing: border-box; }
                            body {
                                font-family: 'Georgia', serif;
                                background: white;
                                padding: 40px 20px;
                            }
                            .certificate {
                                background: white;
                                width: 100%;
                                max-width: 900px;
                                margin: 0 auto;
                                padding: 60px;
                                position: relative;
                                border: 20px solid #2c3e50;
                                text-align: center;
                                box-shadow: 0 0 20px rgba(0,0,0,0.05);
                            }
                            .certificate::before {
                                content: '';
                                position: absolute;
                                top: 15px;
                                left: 15px;
                                right: 15px;
                                bottom: 15px;
                                border: 3px solid #d4af37;
                                pointer-events: none;
                            }
                            .header { text-align: center; margin-bottom: 25px; }
                            .logo { width: 100px; height: 100px; margin: 0 auto 15px; display: block; object-fit: contain; }
                            .college-name { font-size: 26px; font-weight: bold; color: #2c3e50; margin-bottom: 5px; text-transform: uppercase; }
                            .college-details { font-size: 12px; color: #555; line-height: 1.4; }
                            
                            .certificate-title {
                                font-size: 36px; font-weight: bold; color: #2c3e50;
                                margin: 30px 0 20px; text-transform: uppercase;
                                border-bottom: 2px solid #d4af37; padding-bottom: 10px;
                                display: inline-block; width: 100%;
                            }
                            .subtitle { font-size: 18px; color: #666; font-style: italic; margin-bottom: 20px; }
                            .student-name {
                                font-size: 32px; font-weight: bold; color: #1e3c72;
                                margin: 20px 0; border-bottom: 1px solid #d4af37;
                                display: inline-block; min-width: 300px; padding-bottom: 5px;
                            }
                            .achievement-text { font-size: 16px; margin: 20px 0; color: #333; }
                            
                            .course-details {
                                margin: 25px auto; max-width: 600px;
                                background: rgba(212, 175, 55, 0.05);
                                padding: 20px; border-left: 4px solid #d4af37; border-right: 4px solid #d4af37;
                            }
                            .detail-row { display: flex; justify-content: space-between; margin: 8px 0; font-size: 15px; }
                            .detail-label { font-weight: bold; color: #2c3e50; }
                            .detail-value { color: #555; border-bottom: 1px dotted #999; min-width: 200px; text-align: left; padding-left: 10px; }
                            
                            .footer { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; padding: 0 20px; }
                            .sig-block { text-align: center; }
                            .sig-line { border-top: 1.5px solid #2c3e50; width: 150px; margin-top: 40px; padding-top: 5px; font-weight: bold; font-size: 12px; }
                            
                            .seal-area { position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); text-align: center; }
                            .seal { width: 80px; height: 80px; border: 2.5px solid #2c3e50; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #2c3e50; font-weight: bold; background: white; }
                            .qr-id { font-size: 9px; color: #999; margin-top: 5px; }
                            
                            @media print { body { padding: 0; } .certificate { border-width: 20px; } }
                        </style>
                    </head>
                    <body>
                        <div class="certificate">
                            <div class="header">
                                <img src="/college_logo.png" alt="Logo" class="logo">
                                <div class="college-name">College of Engineering Karunagappally</div>
                                <div class="college-details">Affiliated to APJ Abdul Kalam Technological University</div>
                                <div class="college-details">An Institution under IHRD, Govt. of Kerala</div>
                                <div class="college-details">Karunagappally, Kollam - 690 518, Kerala</div>
                            </div>
                            
                            <div class="certificate-title">Certificate of Completion</div>
                            <div class="subtitle">This is to certify that</div>
                            <div class="student-name">${cert.student_name.toUpperCase()}</div>
                            <div class="achievement-text">has successfully completed the course</div>
                            
                            <div class="course-details">
                                <div class="detail-row">
                                    <span class="detail-label">Course Title:</span>
                                    <span class="detail-value">${cert.course || '---'}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Course Code:</span>
                                    <span class="detail-value">${cert.course_code || '---'}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Duration:</span>
                                    <span class="detail-value">${cert.duration || '---'}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Period:</span>
                                    <span class="detail-value">${cert.period || '---'}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Grade:</span>
                                    <span class="detail-value">${cert.grade || '---'}</span>
                                </div>
                            </div>
                            
                            <div class="achievement-text">with dedication and has demonstrated excellent understanding of the subject matter.</div>
                            
                            <div class="footer">
                                <div style="text-align: left; font-size: 14px;"><strong>Date:</strong> ${formattedDate}</div>
                                <div class="sig-block">
                                    <div class="sig-line">Course Coordinator</div>
                                </div>
                                <div class="sig-block">
                                    <div class="sig-line">Principal</div>
                                </div>
                            </div>
                            
                            <div class="seal-area">
                                <div class="seal">COLLEGE<br>SEAL</div>
                                <div class="qr-id">Verification ID: ${cert.qr_code_data}</div>
                            </div>
                        </div>
                    </body>
                </html>
            `;
        } else if (cert.type === 'Event Participation') {
            template = `
                <html>
                    <head>
                        <title>Participation Certificate - ${cert.student_name}</title>
                        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Great+Vibes&family=Montserrat:wght@400;700&display=swap" rel="stylesheet">
                        <style>
                            :root {
                                --gold: #c5a059;
                                --black: #1a1a1a;
                                --white: #ffffff;
                            }

                            body {
                                margin: 0;
                                padding: 40px 20px;
                                background-color: #f0f0f0;
                                font-family: 'Montserrat', sans-serif;
                            }

                            .certificate-container {
                                width: 100%;
                                max-width: 800px;
                                min-height: 560px;
                                background: white;
                                position: relative;
                                border: 1px solid #ddd;
                                box-shadow: 0 20px 40px rgba(0,0,0,0.2);
                                overflow: hidden;
                                padding: 60px 40px;
                                box-sizing: border-box;
                                text-align: center;
                                margin: 0 auto;
                            }

                            /* Decorative Corners */
                            .corner-top {
                                position: absolute;
                                top: 0;
                                left: 0;
                                width: 300px;
                                height: 150px;
                                background: var(--black);
                                clip-path: polygon(0 0, 100% 0, 0 100%);
                            }

                            .corner-top-accent {
                                position: absolute;
                                top: 0;
                                left: 0;
                                width: 320px;
                                height: 170px;
                                background: var(--gold);
                                clip-path: polygon(0 0, 100% 0, 0 100%);
                                z-index: -1;
                                transform: translate(5px, 5px);
                            }

                            .corner-bottom {
                                position: absolute;
                                bottom: 0;
                                right: 0;
                                width: 300px;
                                height: 150px;
                                background: var(--black);
                                clip-path: polygon(100% 0, 100% 100%, 0 100%);
                            }

                            /* Content Styles */
                            .header-logo {
                                width: 80px;
                                margin-bottom: 15px;
                                position: relative;
                            }

                            h1 {
                                font-family: 'Cinzel', serif;
                                font-size: 42px;
                                margin: 10px 0 0 0;
                                letter-spacing: 5px;
                                color: var(--black);
                            }

                            .subtitle {
                                font-size: 14px;
                                text-transform: uppercase;
                                letter-spacing: 2px;
                                margin-bottom: 25px;
                                font-weight: bold;
                            }

                            .college-name {
                                font-weight: 700;
                                font-size: 18px;
                                color: var(--black);
                                margin-bottom: 30px;
                                position: relative;
                            }

                            .presentation-text {
                                font-style: italic;
                                margin-bottom: 15px;
                            }

                            .recipient-name {
                                font-family: 'Great Vibes', cursive;
                                font-size: 52px;
                                color: var(--gold);
                                border-bottom: 2px solid #ddd;
                                display: inline-block;
                                min-width: 450px;
                                margin-bottom: 25px;
                                padding-bottom: 5px;
                            }

                            .event-details {
                                font-size: 16px;
                                line-height: 1.6;
                                margin: 0 auto;
                                max-width: 500px;
                                color: #333;
                            }

                            /* Footer / Signatures */
                            .footer {
                                display: flex;
                                justify-content: space-between;
                                margin-top: 50px;
                                padding: 0 60px;
                            }

                            .sig-block {
                                border-top: 1.5px solid var(--black);
                                width: 180px;
                                padding-top: 10px;
                                font-size: 13px;
                                font-weight: bold;
                            }

                            .medal {
                                width: 90px;
                                display: block;
                                margin: 30px auto 0;
                            }

                            .qr-id {
                                position: absolute;
                                bottom: 15px;
                                left: 50%;
                                transform: translateX(-50%);
                                font-size: 10px;
                                color: #999;
                            }

                            @media print {
                                body { padding: 0; background: white; }
                                .certificate-container { box-shadow: none; border: none; }
                            }
                        </style>
                    </head>
                    <body>

                        <div class="certificate-container">
                            <div class="corner-top"></div>
                            <div class="corner-top-accent"></div>
                            <div class="corner-bottom"></div>

                            <img src="/college_logo.png" alt="CEK Logo" class="header-logo">
                            
                            <div class="college-name">COLLEGE OF ENGINEERING KARUNAGAPPALLY</div>
                            
                            <h1>CERTIFICATE</h1>
                            <div class="subtitle">OF PARTICIPATION</div>

                            <p class="presentation-text">PROUDLY PRESENTED TO</p>
                            <div class="recipient-name">${cert.student_name.toUpperCase()}</div>

                            <p class="event-details">
                                for actively participating in the event <br>
                                <strong>${cert.purpose || 'COLLEGE EVENT'}</strong> <br>
                                held on <strong>${formattedDate}</strong>.
                            </p>

                            <div class="footer">
                                <div class="sig-block">DATE: ${formattedDate}</div>
                                <div class="sig-block">PRINCIPAL</div>
                            </div>

                            <img src="https://cdn-icons-png.flaticon.com/512/179/179249.png" class="medal" alt="Medal">
                            <div class="qr-id">Verification ID: ${cert.qr_code_data}</div>
                        </div>

                    </body>
                </html>
            `;
        } else if (cert.type === 'Transcript Receipt') {
            template = `
                <html>
                    <head>
                        <title>Transcript Receipt - ${cert.student_name}</title>
                        <style>
                            body {
                                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                                background-color: white;
                                padding: 20px;
                            }
                            .receipt-card {
                                width: 100%;
                                max-width: 700px;
                                margin: 0 auto;
                                background: white;
                                padding: 40px;
                                border: 1px solid #ccc;
                                position: relative;
                            }
                            .header {
                                display: flex;
                                align-items: center;
                                border-bottom: 2px solid #003366;
                                padding-bottom: 20px;
                                margin-bottom: 20px;
                            }
                            .logo { width: 80px; margin-right: 20px; }
                            .college-info h1 { margin: 0; font-size: 18px; color: #003366; text-transform: uppercase; }
                            .college-info p { margin: 2px 0; font-size: 11px; color: #555; }
                            .receipt-title { text-align: center; text-decoration: underline; font-weight: bold; margin-bottom: 30px; }
                            .meta-info { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 13px; }
                            .student-details { margin-bottom: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 13px; text-align: left; }
                            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                            th { background-color: #f8f9fa; border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 13px; }
                            td { border: 1px solid #ddd; padding: 10px; font-size: 13px; text-align: left; }
                            .total-row { font-weight: bold; background-color: #f8f9fa; }
                            .footer { margin-top: 50px; display: flex; justify-content: space-between; }
                            .signature-box { text-align: center; width: 150px; border-top: 1px solid #000; padding-top: 5px; font-size: 11px; }
                            .watermark {
                                position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg);
                                font-size: 60px; color: rgba(0, 0, 0, 0.03); pointer-events: none; white-space: nowrap; font-weight: bold;
                            }
                            @media print { body { padding: 0; } .receipt-card { border: none; box-shadow: none; } }
                        </style>
                    </head>
                    <body>
                        <div class="receipt-card">
                            <div class="watermark">OFFICIAL COPY</div>
                            <div class="header">
                                <img src="/college_logo.png" alt="Logo" class="logo">
                                <div class="college-info">
                                    <h1>College of Engineering Karunagappally</h1>
                                    <p>Managed by IHRD, Govt. of Kerala</p>
                                    <p>Thodiyoor P.O., Karunagappally, Kollam - 690523</p>
                                    <p>Phone: 0476 2665935 | Email: principal@cek.ac.in</p>
                                </div>
                            </div>
                            <div class="receipt-title">TRANSCRIPT REQUEST RECEIPT</div>
                            <div class="meta-info">
                                <span><strong>Receipt No:</strong> ${cert.qr_code_data}</span>
                                <span><strong>Date:</strong> ${formattedDate}</span>
                            </div>
                            <div class="student-details">
                                <div><strong>Student Name:</strong> ${cert.student_name}</div>
                                <div><strong>Roll No:</strong> ${cert.admission_no || '---'}</div>
                                <div><strong>Department:</strong> ${cert.course || '---'}</div>
                                <div><strong>Batch:</strong> ${cert.academic_year || '---'}</div>
                            </div>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Description</th>
                                        <th>Qty</th>
                                        <th>Amount (₹)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>Official Academic Transcript (Original)</td>
                                        <td>1</td>
                                        <td>500.00</td>
                                    </tr>
                                    <tr>
                                        <td>Additional Attested Copies</td>
                                        <td>2</td>
                                        <td>200.00</td>
                                    </tr>
                                    <tr>
                                        <td>Postal/Courier Charges</td>
                                        <td>-</td>
                                        <td>50.00</td>
                                    </tr>
                                    <tr class="total-row">
                                        <td colspan="2" style="text-align: right;">Total Amount Paid:</td>
                                        <td>₹ 750.00</td>
                                    </tr>
                                </tbody>
                            </table>
                            <p style="font-size: 11px; text-align: left;"><strong>Note:</strong> Transcripts will be processed within 7-10 working days. Please produce this receipt for physical collection.</p>
                            <div class="footer">
                                <div class="signature-box">Student Signature</div>
                                <div class="signature-box">Authorized Signatory (Office)</div>
                            </div>
                        </div>
                    </body>
                </html>
            `;
        } else {
            // Default template for other certificates
            template = `
                <html>
                    <head>
                        <title>Certificate - ${cert.student_name}</title>
                        <style>
                            body { font-family: 'serif'; text-align: center; padding: 50px; border: 20px solid #2563eb; margin: 20px; }
                            h1 { color: #1e40af; font-size: 48px; }
                            .content { font-size: 24px; margin: 40px 0; }
                            .footer { margin-top: 100px; display: flex; justify-content: space-around; }
                        </style>
                    </head>
                    <body>
                        <p>OFFICIAL DOCUMENT</p>
                        <h1>CERTIFICATE OF ACHIEVEMENT</h1>
                        <div class="content">
                            This is to certify that <br>
                            <strong>${cert.student_name}</strong> <br>
                            has successfully completed the requirements for <br>
                            <strong>${cert.type}</strong>
                        </div>
                        <div class="footer">
                            <div>Date: ${formattedDate}</div>
                            <div>Verification ID: ${cert.qr_code_data || 'N/A'}</div>
                        </div>
                    </body>
                </html>
            `;
        }

        printWindow.document.write(template);
        printWindow.document.close();
        printWindow.print();
    };

    const filteredRequests = requests.filter(r => 
        r.student_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.user_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.type?.toLowerCase().includes(searchQuery.toLowerCase())
    );


    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Certificates & Documents</h1>
                    <p className="text-gray-500 text-sm mt-1">Issue, manage, and verify official institutional documents</p>
                </div>
                <button 
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30 active:scale-95"
                >
                    <Plus className="w-4 h-4" />
                    <span className="font-semibold">Issue New Certificate</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
                <div className="md:col-span-3 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                    <input 
                        type="text" 
                        placeholder="Search by student name, email, or certificate type..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none shadow-sm transition-all"
                    />
                </div>

                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Total Issued</p>
                        <h3 className="text-2xl font-bold text-blue-900 leading-none">{requests.filter(r => r.status === 'Approved').length}</h3>
                    </div>
                    <FileText className="w-8 h-8 text-blue-200" />
                </div>
            </div>


            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="text-lg font-bold text-gray-900">Digital Archive</h2>
                    <div className="flex gap-2">
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">● {requests.filter(r => r.status === 'Approved').length} Issued</span>
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold">● {requests.filter(r => r.status === 'Pending').length} Pending</span>
                    </div>
                </div>
                
                <div className="divide-y divide-gray-100">
                    {loading ? (
                        <div className="p-20 flex flex-col items-center justify-center text-gray-400">
                            <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-500" />
                            <p>Loading document archive...</p>
                        </div>
                    ) : error && requests.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-4 text-sm font-medium">
                                <p className="font-bold mb-1">Database Error</p>
                                <p>{error}</p>
                            </div>
                            <p className="text-gray-500 text-sm">Please ensure you have run the SQL script to create the 'certificate_requests' table.</p>
                            <button 
                                onClick={fetchRequests}
                                className="mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 font-bold transition-colors"
                            >
                                Retry Connection
                            </button>
                        </div>
                    ) : filteredRequests.length === 0 ? (

                        <div className="p-20 text-center text-gray-400">
                            <FileText className="w-16 h-16 mx-auto mb-4 opacity-10" />
                            <p>No certificates found matching your criteria</p>
                        </div>
                    ) : (
                        filteredRequests.map((req) => (
                            <div key={req.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between hover:bg-gray-50/50 transition-all group">
                                <div className="flex items-center gap-4 mb-4 sm:mb-0">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${
                                        req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'
                                    }`}>
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{req.type}</h4>
                                        <p className="text-sm text-gray-500 font-medium">Recipient: {req.student_name} ({req.user_email || 'N/A'})</p>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tight mt-0.5">Reference: {req.qr_code_data || 'Unassigned'}</p>
                                    </div>

                                </div>

                                <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                                    <div className="text-right hidden md:block mr-4">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Status</p>
                                        <span className={`text-xs font-bold ${
                                            req.status === 'Approved' ? 'text-emerald-600' : 'text-orange-600'
                                        }`}>
                                            {req.status}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        {req.qr_code_data && (
                                            <button 
                                                onClick={() => setShowQR(req)}
                                                className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" 
                                                title="Verification QR"
                                            >
                                                <QrCode className="w-5 h-5" />
                                            </button>
                                        )}
                                        {req.status === 'Approved' ? (
                                            <button 
                                                onClick={() => handleDownload(req)}
                                                className="flex items-center gap-2 px-4 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl font-bold text-sm transition-all"
                                            >
                                                <Download className="w-4 h-4" />
                                                <span>Download</span>
                                            </button>
                                        ) : (
                                            <button 
                                                onClick={() => handleApprove(req.id)}
                                                className="flex items-center gap-2 px-4 py-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-xl font-bold text-sm transition-all"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                                <span>Approve</span>
                                            </button>
                                        )}
                                        <button 
                                            onClick={() => handleDelete(req.id)}
                                            className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all" 
                                            title="Delete Record"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>

                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Issue Modal - Simplified */}
            {showModal && (
                <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
                    <div 
                        onClick={() => setShowModal(false)}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <div className="relative bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 pb-2">
                            <h2 className="text-2xl font-bold text-gray-900">Issue Document</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleIssue} className="space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Student Name</label>
                                <input 
                                    required 
                                    value={formData.student_name}
                                    onChange={e => setFormData({...formData, student_name: e.target.value})}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" 
                                    placeholder="Full legal name" 
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Student Email</label>
                                <input 
                                    required 
                                    type="email"
                                    value={formData.user_email}
                                    onChange={e => setFormData({...formData, user_email: e.target.value})}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" 
                                    placeholder="student@example.com" 
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Certificate Type</label>
                                <select 
                                    value={formData.type}
                                    onChange={e => setFormData({...formData, type: e.target.value})}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                >
                                    <option value="Bonafide Certificate">Bonafide Certificate</option>
                                    <option value="Event Participation">Event Participation</option>
                                    <option value="Course Completion Certificate">Course Completion Certificate</option>
                                    <option value="Transcript Receipt">Transcript Receipt</option>
                                </select>
                            </div>

                            {formData.type === 'Bonafide Certificate' && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Admission No</label>
                                        <input 
                                            value={formData.admission_no}
                                            onChange={e => setFormData({...formData, admission_no: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" 
                                            placeholder="ADM/2024/..." 
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Semester</label>
                                        <select 
                                            value={formData.semester}
                                            onChange={e => setFormData({...formData, semester: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Semester</option>
                                            {['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'].map(s => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Branch/Course</label>
                                        <select 
                                            value={formData.course}
                                            onChange={e => setFormData({...formData, course: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Branch</option>
                                            {['CS', 'AD', 'ML', 'EEE', 'EC', 'ME'].map(b => (
                                                <option key={b} value={b}>{b}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Academic Year</label>
                                        <select 
                                            value={formData.academic_year}
                                            onChange={e => setFormData({...formData, academic_year: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Year</option>
                                            {['2023-24', '2024-25', '2025-26'].map(y => (
                                                <option key={y} value={y}>{y}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">DOB</label>
                                        <input 
                                            type="date"
                                            value={formData.dob}
                                            onChange={e => setFormData({...formData, dob: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" 
                                        />
                                    </div>
                                    <div className="col-span-2 space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Purpose</label>
                                        <input 
                                            value={formData.purpose}
                                            onChange={e => setFormData({...formData, purpose: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" 
                                            placeholder="Reason for certificate" 
                                        />
                                    </div>
                                </div>
                            )}

                            {formData.type === 'Course Completion Certificate' && (
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="col-span-2 space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Course Title</label>
                                        <select 
                                            value={formData.course}
                                            onChange={e => setFormData({...formData, course: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Course Title</option>
                                            {['Computer Science', 'AI & DS', 'EEE', 'EC', 'ME', 'AD', 'ML'].map(title => (
                                                <option key={title} value={title}>{title}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Course Code</label>
                                        <select 
                                            value={formData.course_code}
                                            onChange={e => setFormData({...formData, course_code: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Code</option>
                                            {['CEK-CS-01', 'CEK-AD-01', 'CEK-ML-01', 'CEK-EC-01', 'CEK-EEE-01'].map(code => (
                                                <option key={code} value={code}>{code}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Duration</label>
                                        <select 
                                            value={formData.duration}
                                            onChange={e => setFormData({...formData, duration: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Duration</option>
                                            {['40 Hours', '60 Hours', '80 Hours', '3 Months', '6 Months'].map(dur => (
                                                <option key={dur} value={dur}>{dur}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Period</label>
                                        <select 
                                            value={formData.period}
                                            onChange={e => setFormData({...formData, period: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Period</option>
                                            {['Jan - Mar 2024', 'Apr - Jun 2024', 'Jul - Sep 2024', 'Oct - Dec 2024', 'Academic Year 2023-24', 'Academic Year 2024-25'].map(p => (
                                                <option key={p} value={p}>{p}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Grade</label>
                                        <select 
                                            value={formData.grade}
                                            onChange={e => setFormData({...formData, grade: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Grade</option>
                                            {['A+', 'A', 'B+', 'B', 'C', 'Satisfactory'].map(g => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            )}

                            {formData.type === 'Transcript Receipt' && (
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Roll No</label>
                                        <input 
                                            value={formData.admission_no}
                                            onChange={e => setFormData({...formData, admission_no: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" 
                                            placeholder="e.g., 21B045" 
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Department</label>
                                        <select 
                                            value={formData.course}
                                            onChange={e => setFormData({...formData, course: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Dept</option>
                                            {['Computer Science & Eng.', 'AI & DS', 'Electronics & Comm.', 'Electrical & Electronics', 'Mechanical Eng.'].map(dept => (
                                                <option key={dept} value={dept}>{dept}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Batch</label>
                                        <select 
                                            value={formData.academic_year}
                                            onChange={e => setFormData({...formData, academic_year: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                        >
                                            <option value="">Select Batch</option>
                                            {['2021-2025', '2022-2026', '2023-2027', '2024-2028'].map(batch => (
                                                <option key={batch} value={batch}>{batch}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-span-2 space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Note</label>
                                        <input 
                                            value={formData.purpose}
                                            onChange={e => setFormData({...formData, purpose: e.target.value})}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" 
                                            placeholder="e.g., Application pending" 
                                        />
                                    </div>
                                </div>
                            )}
                            <button 
                                disabled={issuing}
                                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                            >
                                {issuing ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Confirm & Issue'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* QR Modal - Simplified */}
            {showQR && (
                <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
                    <div onClick={() => setShowQR(null)} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
                    <div className="relative bg-white rounded-3xl p-10 w-full max-w-sm shadow-2xl flex flex-col items-center border border-gray-100">
                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 border border-blue-100">
                            <QrCode className="w-8 h-8" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-1 text-center">Verify Identity</h2>
                        <p className="text-sm text-gray-500 mb-8 text-center px-4">Scan this code to verify the authenticity of <strong>{showQR.student_name}'s</strong> document.</p>
                        
                        <div className="p-4 bg-white border border-gray-100 rounded-3xl shadow-sm mb-8">
                            <QRCodeCanvas value={showQR.qr_code_data} size={180} level="H" />
                        </div>
                        
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-8">{showQR.qr_code_data}</p>

                        <button onClick={() => setShowQR(null)} className="w-full py-3.5 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-colors">
                            Close Engine
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Certificates;


