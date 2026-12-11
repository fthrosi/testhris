<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- <link rel="stylesheet" href="<?= base_url('assets/css/exit_clearance.css') ?>"> -->
<link rel="stylesheet" href="<?= base_url(); ?>assets/v2/css/exit_clearance/qrcode.css?ver=<?= $version ?? date('Y-m-d H:i:s'); ?>">
<link
    rel="stylesheet"
    href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css"
>

<div class="signature-page">
    <main class="signature-card">
        <header class="signature-header">
            <img
                class="signature-logo"
                src="<?= base_url('assets/images/logo-circle-bg.png') ?>"
                alt="PT. Infrastruktur Bisnis Sejahtera"
            >
            <div class="signature-brand">
                <strong>PT. Infrastruktur Bisnis Sejahtera</strong>
                <span>Digital Signature Verification</span>
            </div>
        </header>

        <div class="signature-content">
            <div class="signature-status" role="status">
                <span class="signature-status-icon"><i class="fas fa-check"></i></span>
                <strong>Signature Verified</strong>
            </div>

            <section class="signature-section" aria-labelledby="signer-information-title">
                <h1 class="signature-section-title" id="signer-information-title">Signer Information</h1>
                <dl class="signature-details">
                    <div class="signature-detail">
                        <dt>Full Name</dt>
                        <dd><?= $nama ?></dd>
                    </div>
                    <div class="signature-detail">
                        <dt>Employee ID (NIK)</dt>
                        <dd><?= $nik ?></dd>
                    </div>
                    <div class="signature-detail">
                        <dt>Position</dt>
                        <dd><?= $position ?></dd>
                    </div>
                </dl>
            </section>

            <section class="signature-section" aria-labelledby="approval-details-title">
                <h2 class="signature-section-title" id="approval-details-title">Approval Details</h2>
                <dl class="signature-details">
                    <div class="signature-detail">
                        <dt>Ticket Number</dt>
                        <dd><?= $request_id ?></dd>
                    </div>
                    <div class="signature-detail">
                        <dt>Form Type</dt>
                        <dd>Exit Clearance</dd>
                    </div>
                    <div class="signature-detail">
                        <dt>Signed At</dt>
                        <dd><?= $tanggal_submit ?></dd>
                    </div>
                </dl>
            </section>
        </div>

        <footer class="signature-footer">
            HRIS · PT. Infrastruktur Bisnis Sejahtera
        </footer>
    </main>
</div>
