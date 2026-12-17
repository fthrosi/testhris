<link rel="stylesheet" href="<?= base_url(); ?>assets/v2/css/exit_clearance/overview_ec.css?ver=<?= $version ?? date('Y-m-d H:i:s'); ?>">
<link rel="stylesheet" href="<?= base_url(); ?>assets/v2/css/exit_clearance/exit_interview.css?ver=<?= $version ?? date('Y-m-d H:i:s'); ?>">
<div class="offboarding-portal">

    <!-- VIEW 1: OVERVIEW PILIHAN OFFBOARDING -->
    <section id="overview-view" class="ob-view" aria-labelledby="page-heading">
        <div class="ob-header">
            <span class="ob-pill">Employee Separation</span>
            <h1 id="page-heading" class="ob-title">Pilih Kategori Pengajuan Offboarding</h1>
            <p class="ob-desc">
                Klik salah satu kategori di bawah ini untuk langsung membuka formulir administrasi pengakhiran hubungan kerja sesuai kebutuhan Anda.
            </p>
        </div>

        <div class="ob-grid">

            <!-- Card 1: Resign -->
            <div
                data-data="Resign"
                class="ob-card"
                role="button"
                tabindex="0"
                data-target="resign"
                aria-label="Ajukan Resign - Pengunduran Diri Sukarela"
            >
                <div>
                    <div class="ob-card-top">
                        <div class="ob-card-icon">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </div>
                        <span class="ob-card-badge">Voluntary</span>
                    </div>
                    <h2 class="ob-card-title">Resign</h2>
                    <p class="ob-card-subtitle">Pengunduran Diri Sukarela</p>
                    <p class="ob-card-text">
                        Pengajuan berhenti bekerja atas inisiatif pribadi karyawan sesuai ketentuan masa pemberitahuan (one month notice).
                    </p>
                </div>
                <div class="ob-card-footer">
                    <span>Ajukan Resign</span>
                    <span class="ob-card-arrow">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </span>
                </div>
            </div>

            <!-- Card 2: Termination of Employee / Retired -->
            <div
                data-data="Termination"
                class="ob-card"
                role="button"
                tabindex="0"
                data-target="termination"
                aria-label="Proses Termination of Employee atau Retired"
            >
                <div>
                    <div class="ob-card-top">
                        <div class="ob-card-icon">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <span class="ob-card-badge">Company / Pension</span>
                    </div>
                    <h2 class="ob-card-title">Termination of Employee / Retired</h2>
                    <p class="ob-card-subtitle">Pemutusan Hubungan Kerja / Pensiun</p>
                    <p class="ob-card-text">
                        Pengakhiran hubungan kerja berdasarkan keputusan perusahaan, efisiensi, evaluasi kinerja, atau memasuki usia pensiun.
                    </p>
                </div>
                <div class="ob-card-footer">
                    <span>Proses Termination / Retired</span>
                    <span class="ob-card-arrow">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </span>
                </div>
            </div>

            <!-- Card 3: End of Contract -->
            <div
                data-data="EndOfContract"
                class="ob-card"
                role="button"
                tabindex="0"
                data-target="contract"
                aria-label="Proses End of Contract - Habis Masa Kontrak"
            >
                <div>
                    <div class="ob-card-top">
                        <div class="ob-card-icon">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <span class="ob-card-badge">PKWT Completion</span>
                    </div>
                    <h2 class="ob-card-title">End of Contract</h2>
                    <p class="ob-card-subtitle">Habis Masa Kontrak</p>
                    <p class="ob-card-text">
                        Penyelesaian masa kerja karyawan kontrak (PKWT) atau proyek tertentu yang telah berakhir tanpa perpanjangan kontrak baru.
                    </p>
                </div>
                <div class="ob-card-footer">
                    <span>Proses End of Contract</span>
                    <span class="ob-card-arrow">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </span>
                </div>
            </div>

        </div>
    </section>

</div>