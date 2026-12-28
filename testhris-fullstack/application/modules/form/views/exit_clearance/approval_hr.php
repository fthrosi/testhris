<?php 
    $resignation_date = !empty($resignation_letter['resignation_date']) ? date('d F Y', strtotime($resignation_letter['resignation_date'])) : '';
    $last_working_date = !empty($resignation_letter['last_date']) ? date('d F Y', strtotime($resignation_letter['last_date'])) : '';
    $last_working_date_user = !empty($resignation_letter['last_date_user']) ? date('d F Y', strtotime($resignation_letter['last_date_user'])) : '';
    $notes = isset($resignation_letter['notes']) ? $resignation_letter['notes'] : '';
    $filename = isset($resignation_letter['file_path']) ? $resignation_letter['file_path'] : '';
    $has_resignation_letter = !empty($filename);
    $have_note = !empty($have_note) ? true : false;
?>
<div class="wrap-submit-rl">
    <input type="hidden" class="hidden" id="request_id" value="<?= $header['id_form_request'] ?>">
    <input type="hidden" class="hidden" id="filename" value="<?= htmlspecialchars($filename, ENT_QUOTES, 'UTF-8') ?>">
    <input type="hidden" class="hidden" id="is_generated" value="<?= $is_generated ? '1' : '0' ?>">
    <input type="hidden" class="hidden" id="employee_id" value="<?= $form_request['employee_id'] ?>">
    <input type="hidden" class="hidden" id="have_note" value="<?= $have_note ? '1' : '0' ?>">
    <input type="hidden" class="hidden" id="type" value="<?= $resignation_letter['type'] ?>">
    <input type="hidden" class="hidden" id="has_resignation_letter" value="<?= $has_resignation_letter ? '1' : '0' ?>">
    <div class="title-section-resign">
        <div class="number-step-resign">
                2
        </div>
        <div class="title-step-resign">
                Approval Resignation Letter
        </div>
    </div>
    <div class="table-responsive">
        <table class="table table-striped table-tranx is-compact fs-13px" id="table_matrix_prev">
            <thead>
                <tr>
                    <th class="w-5">Layer</th>
                    <th class="w-20">Approval Name</th>
                    <th class="w-20">Approval Email</th>
                    <th class="w-10">Status</th>
                    <th class="w-10 text-left">Date</th>
                    <th class="w-10">Action</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($approval as $key => $value) {  ?>
                <tr>
                    <td><?=$value['layer'];?>.</td>
                    <td width="25%"><?=$value['complete_name'];?></td>
                    <td width="25%"><?=$value['email'];?></td>
                    <td><?=approval_status($value['status']);?></td>
                    <td class="text-left">
                        <?php if($value['status'] !== "In Progress"): ?>
                            <?= str_replace('.000','', $value['acted_at']);?>
                        <?php endif; ?>
                    </td>
                    <td>
                        <?php if($value['last_app']): ?>
                            <a href="<?= base_url('inbox/detail_req_resignation_letter_hr/'.encode_url($header['id_form_request'])) ?>" class="btn btn-sm btn-primary">View</a>
                        <?php else: ?>
                            <a href="<?= base_url('inbox/detail_req_resignation_letter/'.encode_url($header['id_form_request'])) ?>" class="btn btn-sm btn-primary">View</a>
                        <?php endif; ?>
                    </td>
                </tr>
                <?php } ?>
            </tbody>
        </table>
    </div>
    <div class="content-submit-rl">
        <form class="form-submit-rl" id="form-submit-rl" method="POST" action="<?= base_url('form/update_resignation_letter') ?>">
            <div class="form-group-resign">
                    <div class="date-field-hr">
                            <div class="date-field-label">
                                    Resignation Submission Date
                            </div>

                            <input
                                    type="text"
                                    autocomplete="off"
                                    placeholder="Input Submission Date"
                                    id="resignation_date_hr"
                                    class="form-control date-field-input last-date"
                                    value="<?= htmlspecialchars($resignation_date, ENT_QUOTES, 'UTF-8') ?>"
                                    readonly
                            >
                    </div>
                    <div class="date-field-hr">
                            <div class="date-field-label">
                                    Last Working Date User
                            </div>

                            <input
                                    type="text"
                                    id="last_working_date_user"
                                    class="form-control date-field-input last-date"
                                    value="<?= htmlspecialchars($last_working_date_user, ENT_QUOTES, 'UTF-8') ?>"
                                    readonly
                            >
                    </div>
                    <div class="date-field-hr">
                            <div class="date-field-label">
                                    Last Working Date HR
                            </div>

                            <input
                                    type="text"
                                    id="last_working_date_hr"
                                    class="form-control date-field-input <?= $last_approver ? '' : 'last-date' ?>"
                                    value="<?= htmlspecialchars($last_working_date, ENT_QUOTES, 'UTF-8') ?>"
                                    <?= $last_approver ? '' : 'readonly' ?>
                            >
                    </div>
            </div>
            <div class="custom-file-wrapper">
                    <span class="custom-file-label-title">Upload Resignation Letter (PDF, max 20 MB)</span>

                    <!-- Input asli disembunyikan, tetap pakai name="..." yang sama dengan backend CI3 -->
                    <input <?= $resignation_letter['type'] === "RESIGN" ? 'disabled' : '' ?> type="file" name="resignation_letter" id="resignationFile" accept=".pdf,application/pdf" hidden onchange="updateFileUI(this)" <?= !$is_before_action ? 'disabled' : '' ?>>

                    <div id="dropzoneArea" class="custom-dropzone <?= $has_resignation_letter ? 'has-file' : '' ?>">
                            <div class="dropzone-info">
                            <div class="pdf-badge">PDF</div>
                            <div class="file-text-wrap">
                                <a
                                    id="fileTitle"
                                    class="file-main-text"
                                    <?= $has_resignation_letter ? 'href="' . base_url('form/view_resignation_letter/' . rawurlencode((string) $form_request['employee_id']) . '/' . rawurlencode(basename($filename))) . '" target="_blank" rel="noopener noreferrer"' : '' ?>
                                ><?= $has_resignation_letter ? htmlspecialchars(basename($filename), ENT_QUOTES, 'UTF-8') : 'Pilih atau seret file PDF ke sini' ?></a>
                                <div id="fileMeta" class="file-sub-text"><?= $has_resignation_letter ? 'Klik nama file untuk preview PDF' : 'Maksimal ukuran file 20 MB' ?></div>
                            </div>
                            </div>
                            <?php
                             if($resignation_letter['type'] !== "RESIGN"):
                            ?>
                            <button id="browseBtnText" type="button" class="browse-pill" <?= !$is_before_action ? 'disabled' : '' ?>><?= $has_resignation_letter ? 'Ganti File' : 'Pilih File' ?></button>
                            <?php endif; ?>
                    </div>
            </div>
            <div class="notes-field">
                    <div class="notes-field-label">
                            Additional Notes User
                    </div>

                    <textarea
                            id="notes"
                            class="form-control notes-field-input"
                            placeholder="Enter your notes here(max 255 characters)"
                            maxlength="255"
                            readonly
                    ><?= htmlspecialchars($notes, ENT_QUOTES, 'UTF-8') ?></textarea>
            </div>
            <div id="button-submit-rl" class="button-submit-rl">
                <button id="approve_ec_back" type="reset" class="btn btn-warning">Back</button>
                <?php if($last_approver): ?>
                    <?php if((int)$header['status'] !== 1): ?>
                        <button id="btn_hr_revise" type="button" class="btn btn-danger">Revise</button>
                    <?php endif; ?>
                    <?php if($is_before_action): ?>
                        <button id="btn_hr_approve" type="button" class="btn btn-success">Approve</button>
                    <?php endif; ?>
                <?php endif; ?>
            </div>
        </form>
    </div>
    
    <div class="">
        <div class="nk-reply-header nk-ibx-reply-header">
            <div class="nk-reply-desc">
                <div class="nk-reply-info">
                    <div class="nk-reply-author lead-text">
                    <h5 class="text-soft">Notes</h5> 
                    </div>
                </div>
            </div>
        </div>
        <div class="nk-reply-body nk-ibx-reply-body">
            <div class="nk-reply-entry entry">
                <div class="nk-block">
                    <div class="nk-block-head nk-block-head-sm nk-block-between">
                        <a id="add_note" data-id="<?= $header['id_form_request'] ?>" data-type="Resignation Letter" class="btn btn-md text-primary">+ Add Note</a>
                    </div>
                    <?php foreach ($reason as $key => $value) { ?>
                        <div class="bq-note">
                                <div class="bq-note-item">
                                    <div class="bq-note-text">
                                        <p><?= $value['note'] ?></p>
                                    </div>
                                    <div class="bq-note-meta">
                                        <span class="bq-note-added">Added on <span class="date"><?= $value['created_at'] ?></span></span>
                                        <span class="bq-note-sep sep">|</span>
                                        <span class="bq-note-by text-dark">By <strong><?= $value['created_by'] ?></strong></span>
                                    </div>
                                </div>
                        </div>
                        <hr>
                    <?php } ?>
                </div>
            </div>
        </div>
    </div>
</div>