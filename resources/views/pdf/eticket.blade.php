<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>E-Ticket {{ $booking->booking_code }}</title>
    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            color: #0F172A;
            margin: 0;
            padding: 24px;
            background: #F8FAFC;
        }
        .ticket {
            background: #FFFFFF;
            border: 2px solid #0F766E;
            border-radius: 12px;
            overflow: hidden;
        }
        .header {
            background: #0F766E;
            color: #FFFFFF;
            padding: 20px 24px;
        }
        .header h1 {
            margin: 0;
            font-size: 20px;
            letter-spacing: 0.4px;
        }
        .header p {
            margin: 4px 0 0;
            font-size: 12px;
            color: #CCFBF1;
        }
        .content {
            padding: 24px;
        }
        table.info {
            width: 100%;
            border-collapse: collapse;
        }
        table.info td {
            vertical-align: top;
            padding: 6px 4px;
            font-size: 12px;
        }
        .label {
            color: #64748B;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .value {
            font-size: 13px;
            font-weight: bold;
            color: #0F172A;
            margin-top: 2px;
        }
        .badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: bold;
            background: #D1FAE5;
            color: #065F46;
        }
        .qr-box {
            text-align: center;
            border: 1px dashed #CBD5E1;
            border-radius: 10px;
            padding: 16px;
            background: #F8FAFC;
        }
        .footer {
            margin-top: 18px;
            padding-top: 12px;
            border-top: 1px solid #E2E8F0;
            font-size: 11px;
            color: #64748B;
        }
    </style>
</head>
<body>
    <div class="ticket">
        <div class="header">
            <h1>TADULAKO EKSPLOR — E-TICKET RESMI</h1>
            <p>Platform Tiket Wisata Sulawesi Tengah &bull; Kode Booking: {{ $booking->booking_code }}</p>
        </div>
        <div class="content">
            <table class="info">
                <tr>
                    <td style="width: 64%;">
                        <div style="margin-bottom: 12px;">
                            <div class="label">Destinasi Wisata</div>
                            <div class="value" style="font-size: 16px; color: #0F766E;">{{ $booking->destination->name }}</div>
                            <div style="font-size: 11px; color: #475569;">{{ $booking->destination->regency }} &bull; {{ $booking->destination->category }}</div>
                        </div>

                        <table class="info">
                            <tr>
                                <td style="width: 50%;">
                                    <div class="label">Nama Pengunjung</div>
                                    <div class="value">{{ $booking->user->name }}</div>
                                </td>
                                <td style="width: 50%;">
                                    <div class="label">Asal Provinsi</div>
                                    <div class="value">{{ $booking->user->origin_province }}</div>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="label">Tanggal Kunjungan</div>
                                    <div class="value">{{ \Carbon\Carbon::parse($booking->visit_date)->translatedFormat('d F Y') }}</div>
                                </td>
                                <td>
                                    <div class="label">Jumlah Tiket</div>
                                    <div class="value">{{ $booking->quantity }} Orang</div>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="label">Total Pembayaran</div>
                                    <div class="value">Rp {{ number_format($booking->total_amount, 0, ',', '.') }}</div>
                                </td>
                                <td>
                                    <div class="label">Status Tiket</div>
                                    <div class="value"><span class="badge">{{ strtoupper($booking->payment_status) }} / {{ strtoupper($booking->booking_status) }}</span></div>
                                </td>
                            </tr>
                        </table>

                        @if($booking->destination->is_mountain)
                            <div style="margin-top: 12px; padding: 8px 10px; background: #FEF3C7; border-radius: 6px; font-size: 11px; color: #92400E;">
                                <strong>Pendakian Gunung &amp; SIMAKSI:</strong> Wajib melapor ke Pos Pendakian. Kontak Darurat: {{ $booking->emergency_contact ?? '-' }}
                            </div>
                        @endif
                    </td>
                    <td style="width: 36%;">
                        <div class="qr-box">
                            <img src="{{ $qrDataUri }}" alt="QR Code" style="width: 170px; height: 170px;">
                            <div style="margin-top: 8px; font-weight: bold; font-size: 13px; letter-spacing: 1px;">{{ $booking->booking_code }}</div>
                            <div style="font-size: 10px; color: #64748B; margin-top: 4px;">Tunjukkan QR ini kepada petugas Mitra di pintu masuk</div>
                        </div>
                    </td>
                </tr>
            </table>

            <div class="footer">
                <strong>Catatan Penting:</strong>
                Pembatalan atau perubahan jadwal (reschedule) hanya diperbolehkan maksimal sebelum H-3 (72 jam sebelum tanggal kunjungan).
                Tiket ini hanya mencakup retribusi masuk destinasi wisata.
            </div>
        </div>
    </div>
</body>
</html>
