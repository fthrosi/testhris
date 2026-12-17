var isSubmitted = $('#is_submitted').val() === '1';

function initResignationDatepicker() {
    if (!$('#resignation_date').hasClass('hasDatepicker')) {
        $('#resignation_date').datepicker({
            format: 'dd MM yyyy',
            autoclose: true,
            todayHighlight: true,
            startDate: new Date()
        });
    }
}

if (!isSubmitted) {
    initResignationDatepicker();
}

$('#resignation_date').on('changeDate', function(e) {
    var date = $(this).val();
    var notice_period = parseInt($('#notice_period').val());
    var formattedDate = calculate_last_day(date, notice_period);
    $('#last_working_date').val(formattedDate);
});
$(document).on('click', '#cancel_btn_edit', function() {
    var is_user = $('#is_user').val() === '1';
    if (!is_user) {
        window.location.href = base_url + 'inbox/approval_resignation_letter';
    } else {
        window.location.href = base_url + 'home/request';
    }
});
$(document).on('click', '#approve_back', function() {
    var can_approve = $('#can_approve').val() === '1';
    if (can_approve) {
        window.location.href = base_url + 'inbox/approval_resignation_letter';
    } else {
        window.location.href = base_url + 'home/request';
    }
});
$(document).on('click', '#cancel_btn', function() {
    var request_id = $('#request_id').val();
    Swal.fire({
        title: 'Are you sure?',
        text: "Your resignation request will be canceled.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, cancel it!',
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: base_url + 'form/updateStatus',
                type: 'POST',
                data: {
                    status: 4,
                    request_id: request_id
                },
                success: function(response) {
                    if (response.status) {
                        window.location.href = base_url + 'home/request';
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: response.message,
                            timer: 5000,
                            timerProgressBar: true,
                        });
                    }
                }
            });
        }
    });
});

$(document).on('click', '#back_btn_user', function() {
        window.location.href = base_url + 'home/request';
});

function calculate_last_day($resignationDate, $noticeMonth)
    {
        const date = new Date($resignationDate);
        const originalDay =  date.getDate();
        // Pindah ke tanggal 1 untuk menghindari masalah
        // ketika tanggal asli adalah 29, 30, atau 31
        date.setDate(1);

        // Tambahkan notice period
        date.setMonth(date.getMonth() + $noticeMonth);
        
        

        // Jumlah hari pada bulan tujuan
        const daysInTargetMonth = new Date(
            date.getFullYear(),
            date.getMonth() + 1,
            0
        ).getDate();

        // jika tidak gunakan tanggal terakhir bulan tersebut
        const targetDay = Math.min(originalDay, daysInTargetMonth);

        date.setDate(
            targetDay
        );

        // Jika tanggal asli tersedia di bulan tujuan,
        // kurangi 1 hari.
        // Jika tidak tersedia, tetap di akhir bulan.
        if (originalDay <= daysInTargetMonth) {
            date.setHours(date.getHours() - 24);
        }
        return formatDateIndonesia(date);
    }
function formatDateIndonesia(date) {
    const months = [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember'
    ];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${day} ${month} ${year}`;
}
$('#generated_rl_pdf').on('click', function() {
    var filename = $('#filename').val();
    var employee_id = $('#employee_id').val();
    if (filename) {
        var url = base_url + 'form/view_resignation_letter/' + employee_id + '/' + filename;
        window.open(url, '_blank');
    }
});

$('#form-submit-rl').on('submit', function(e) {
    e.preventDefault();

    var form = $(this);
    var submitData = new FormData(this);
    var resignation_date = $('#resignation_date').val();
    var last_working_date = $('#last_working_date').val();
    var notes = $('#notes').val();
    var id_request = $('#id_encode').val();
    var fileInput = $('#resignationFile').get(0);
    var file = fileInput && fileInput.files[0];
    var hasExistingFile = $('#has_resignation_letter').val() === '1';
    var type = $('#type').val();
    if(type === 'RESIGN'){
        if (!file && !hasExistingFile) {
            Swal.fire({
                icon: 'warning',
                title: 'PDF Required',
                text: 'Please select a PDF resignation letter.',
            });
            return;
        }

        if (file && !/\.pdf$/i.test(file.name)) {
            Swal.fire({
                icon: 'warning',
                title: 'PDF Required',
                text: 'Please select a PDF resignation letter.',
            });
            return;
        }

        if (file && file.size > 20 * 1024 * 1024) {
            Swal.fire({
                icon: 'warning',
                title: 'File Too Large',
                text: 'The PDF must be 20 MB or smaller.',
            });
            return;
        }
    }
    if (!resignation_date || !last_working_date) {
        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Data',
            text: 'Please fill in the resignation date and last working date.',
            timer: 5000,
        timerProgressBar: true,
        });

        return;
    }
    submitData.append('request_id', $('#request_id').val());
    submitData.append('resignation_date', resignation_date);
    submitData.append('last_working_date', last_working_date);
    submitData.append('notes', notes);

    $.ajax({
        url: form.attr('action'),
        type: 'POST',
        data: submitData,
        processData: false,
        contentType: false,
        dataType: 'json',

        beforeSend: function() {
            Swal.fire({
                title: 'Submitting...',
                text: 'Please wait',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });
        },

        success: function(response) {

            if (response.status) {

                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: response.message,
                    timer: 5000,
                    timerProgressBar: true,
                }).then(() => {
                    // kalau mau reload setelah submit
                    // location.reload();
                    window.location.href = base_url + 'inbox/detail_req_resignation_letter/' + id_request;
                });

            } else {

                Swal.fire({
                    icon: 'error',
                    title: 'Failed',
                    text: response.message,
                    timer: 5000,
                    timerProgressBar: true
                });

            }
        },

        error: function(xhr) {
            var message = xhr.responseJSON && xhr.responseJSON.message
                ? xhr.responseJSON.message
                : 'Something went wrong while submitting the resignation request.';

            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: message,
                timer: 5000,
                timerProgressBar: true
            });
        }
        });
});

$('#btn_edit').on('click', function(e) {
    var button = $(this);
    button.text('Processing...');
    button.prop('disabled', true);
    var request_id = $('#request_id').val();
    $.ajax({
        url: base_url + 'form/updateStatus',
        type: 'POST',
        data: {
            status: 0,
            request_id: request_id
        },
        success: function(response) {
            if (response.status) {
                button.hide();
                $('#is_submitted').val('0');
                $('#just_view').val('0');
                $('#cancel_btn').hide();
                $('#edit_mode').val('1');
                $('#resignation_date, #notes').prop('readonly', false);
                $('#resignationFile').prop('disabled', false);
                $('#submit_btn').show();
                initResignationDatepicker();
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: response.message,
                    timer: 5000,
                    timerProgressBar: true
                });
            }
        }
    });
});
$('#revise_btn').on('click', function(e) {
    e.preventDefault();

    var id = $('#id_form_request').val();

    Swal.fire({
        title: 'Revise Resignation Letter',
        text: 'Please provide a reason for revision.',
        input: 'textarea',
        inputPlaceholder: 'Enter your reason...',
        inputAttributes: {
            'aria-label': 'Enter your reason',
            'maxlength': 255
        },
        showCancelButton: true,
        confirmButtonText: 'Submit',
        cancelButtonText: 'Cancel',
        reverseButtons: true,

        inputValidator: (value) => {
            if (!value || !value.trim()) {
                return 'Reason is required!';
            }
        }
    }).then((result) => {

        if (result.isConfirmed) {

            const notes = result.value;
            $.ajax({
                url: base_url + 'inbox/do_approval_resignation_letter',
                type: 'POST',
                data: {
                    id: id,
                    status: "Revised",
                    notes: notes,
                },
                dataType: 'json',

                beforeSend: function() {
                    Swal.fire({
                        title: 'Submitting...',
                        text: 'Please wait',
                        allowOutsideClick: false,
                        didOpen: () => {
                            Swal.showLoading();
                        }
                    });
                },

                success: function(response) {

                    if (response.status) {

                        Swal.fire({
                            icon: 'success',
                            title: 'Success',
                            text: response.message,
                            timer: 5000,
                            timerProgressBar: true,
                        }).then(() => {
                            // kalau mau reload setelah submit
                            // location.reload();
                            window.location.href = base_url + 'inbox/approval_resignation_letter';
                        });

                    } else {

                        Swal.fire({
                            icon: 'error',
                            title: 'Failed',
                            text: response.message,
                            timer: 5000,
                            timerProgressBar: true
                        });

                    }
                },

                error: function(xhr) {

                    console.log(xhr.responseText);

                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: 'Something went wrong while submitting the resignation request.',
                        timer: 5000,
                        timerProgressBar: true
                    }).then(() => {
                        // kalau mau reload setelah submit
                        location.reload();
                    });
                }
            });
        }
    });
    
});
$('#approve_btn').on('click', function(e) {
    e.preventDefault();

    var id = $('#id_form_request').val();

    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, Approve it!',
    }).then((result) => {

        if (result.isConfirmed) {

            $.ajax({
                url: base_url + 'inbox/do_approval_resignation_letter',
                type: 'POST',
                data: {
                    id: id,
                    status: "Approved",
                },
                dataType: 'json',

                beforeSend: function() {
                    Swal.fire({
                        title: 'Submitting...',
                        text: 'Please wait',
                        allowOutsideClick: false,
                        didOpen: () => {
                            Swal.showLoading();
                        }
                    });
                },

                success: function(response) {

                    if (response.status) {

                        Swal.fire({
                            icon: 'success',
                            title: 'Success',
                            text: response.message,
                            timer: 5000,
                            timerProgressBar: true,
                        }).then(() => {
                            // kalau mau reload setelah submit
                            // location.reload();
                            window.location.href = base_url + 'inbox/approval_resignation_letter';
                        });

                    } else {

                        Swal.fire({
                            icon: 'error',
                            title: 'Failed',
                            text: response.message,
                            timer: 5000,
                            timerProgressBar: true
                        }).then(() => {
                            // kalau mau reload setelah submit
                            location.reload();
                        });

                    }
                },

                error: function(xhr) {

                    console.log(xhr.responseText);

                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: 'Something went wrong while submitting the resignation request.',
                        timer: 5000,
                        timerProgressBar: true
                    }).then(() => {
                            // kalau mau reload setelah submit
                            location.reload();
                        });
                }
            });
        }
    });
    
});
$('#add_note').on('click', function(e) {
    e.preventDefault();
    var type = $(this).data('type');
    var id = $(this).data('id');

    Swal.fire({
        title: 'Note',
        input: 'textarea',
        inputPlaceholder: 'Enter your note here',
        inputAttributes: {
            'aria-label': 'Enter your note here'
        },
        showCancelButton: true,
        confirmButtonText: 'Submit',
        cancelButtonText: 'Cancel',
        reverseButtons: true,

        inputValidator: (value) => {
            if (!value || !value.trim()) {
                return 'Note is required!';
            }
        }
    }).then((result) => {

        if (result.isConfirmed) {

            const notes = result.value;
            $.ajax({
                url: base_url + 'inbox/addNote',
                type: 'POST',
                data: {
                    type: type,
                    id: id,
                    notes: notes,
                },
                dataType: 'json',

                beforeSend: function() {
                    Swal.fire({
                        title: 'Submitting...',
                        text: 'Please wait',
                        allowOutsideClick: false,
                        didOpen: () => {
                            Swal.showLoading();
                        }
                    });
                },

                success: function(response) {

                    if (response.status) {

                        Swal.fire({
                            icon: 'success',
                            title: 'Success',
                            text: response.message,
                            timer: 5000,
                            timerProgressBar: true,
                        }).then(() => {
                            // kalau mau reload setelah submit
                            location.reload();
                        });

                    } else {

                        Swal.fire({
                            icon: 'error',
                            title: 'Failed',
                            text: response.message,
                            timer: 5000,
                            timerProgressBar: true
                        });

                    }
                },

                error: function(xhr) {

                    console.log(xhr.responseText);

                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: 'Something went wrong while submitting the resignation request.',
                        timer: 5000,
                        timerProgressBar: true
                    });
                }
            });
        }
    });
    
});
$(document).on('click', '.show-file-ec',function() {
    var filename = $(this).data('filename');
    var employee_id = $(this).data('id-employee');
    if (filename) {
        var url = base_url + 'form/view_ec_pdf/' + employee_id + '/' + filename;
        window.open(url, '_blank');
    }
});
$(document).on('click', '.approval_ec_btn',function(e) {
    e.preventDefault();

    var id = $(this).data('id');
    var status = $(this).data('status');
    if(status === "Revised"){
        Swal.fire({
            title: 'Revise Exit Clearance',
            text: 'Please provide a reason for revision.',
            input: 'textarea',
            inputPlaceholder: 'Enter your reason...',
            inputAttributes: {
                'aria-label': 'Enter your reason',
                'maxlength': 255
            },
            showCancelButton: true,
            confirmButtonText: 'Submit',
            cancelButtonText: 'Cancel',
            reverseButtons: true,

            inputValidator: (value) => {
                if (!value || !value.trim()) {
                    return 'Reason is required!';
                }
            }
        }).then((result) => {

            if (result.isConfirmed) {

                const notes = result.value;
                $.ajax({
                    url: base_url + 'form/do_approval_exit_clearance',
                    type: 'POST',
                    data: {
                        id: id,
                        status: status,
                        notes: notes,
                    },
                    dataType: 'json',

                    beforeSend: function() {
                        Swal.fire({
                            title: 'Submitting...',
                            text: 'Please wait',
                            allowOutsideClick: false,
                            didOpen: () => {
                                Swal.showLoading();
                            }
                        });
                    },

                    success: function(response) {

                        if (response.status) {

                            Swal.fire({
                                icon: 'success',
                                title: 'Success',
                                text: response.message,
                                timer: 5000,
                                timerProgressBar: true,
                            }).then(() => {
                                // kalau mau reload setelah submit
                                // location.reload();
                                window.location.href = base_url + 'inbox/approval_resignation_letter';
                            });

                        } else {

                            Swal.fire({
                                icon: 'error',
                                title: 'Failed',
                                text: response.message,
                                timer: 5000,
                                timerProgressBar: true
                            });

                        }
                    },

                    error: function(xhr) {

                        console.log(xhr.responseText);

                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Something went wrong while submitting the resignation request.',
                            timer: 5000,
                            timerProgressBar: true
                        }).then(() => {
                            // kalau mau reload setelah submit
                            location.reload();
                        });
                    }
                });
            }
        });
    }else{
        $.ajax({
            url: base_url + 'form/do_approval_exit_clearance',
            type: 'POST',
            data: {
                id: id,
                status: status,
            },
            dataType: 'json',

            beforeSend: function() {
                Swal.fire({
                    title: 'Submitting...',
                    text: 'Please wait',
                    allowOutsideClick: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });
            },

            success: function(response) {

                if (response.status) {

                    Swal.fire({
                        icon: 'success',
                        title: 'Success',
                        text: response.message,
                        timer: 5000,
                        timerProgressBar: true,
                    }).then(() => {
                        // kalau mau reload setelah submit
                        // location.reload();
                        window.location.href = base_url + 'inbox/approval_resignation_letter';
                    });

                } else {

                    Swal.fire({
                        icon: 'error',
                        title: 'Failed',
                        text: response.message,
                        timer: 5000,
                        timerProgressBar: true
                    });

                }
            },

            error: function(xhr) {

                console.log(xhr.responseText);

                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Something went wrong while submitting the resignation request.',
                    timer: 5000,
                    timerProgressBar: true
                }).then(() => {
                    // kalau mau reload setelah submit
                    location.reload();
                });
            }
        });
    }
    
});
$(document).on('click', '#approve_ec_back', function() {
        window.location.href = base_url + 'inbox/approval_resignation_letter';
});

var resignationFilePreviewUrl = null;
var resignationFileInitialState = null;

function updateFileUI(input) {
  const dropzone = document.getElementById('dropzoneArea');
  const titleEl = document.getElementById('fileTitle');
  const metaEl = document.getElementById('fileMeta');
  const btnEl = document.getElementById('browseBtnText');

  if (!resignationFileInitialState) {
    resignationFileInitialState = {
      title: titleEl.textContent,
      href: titleEl.getAttribute('href'),
      meta: metaEl.textContent,
      button: btnEl.textContent,
      hasFile: dropzone.classList.contains('has-file')
    };
  }

  if (input.files && input.files[0]) {
    const file = input.files[0];
    const sizeMB = file.size / (1024 * 1024);

    if (sizeMB > 20) {
      alert('Ukuran file maksimal 20 MB.');
      input.value = '';
      if (resignationFilePreviewUrl) {
        URL.revokeObjectURL(resignationFilePreviewUrl);
        resignationFilePreviewUrl = null;
      }
      if (resignationFileInitialState.href) {
        titleEl.href = resignationFileInitialState.href;
      } else {
        titleEl.removeAttribute('href');
      }
      titleEl.textContent = resignationFileInitialState.title;
      metaEl.textContent = resignationFileInitialState.meta;
      btnEl.textContent = resignationFileInitialState.button;
      dropzone.classList.toggle('has-file', resignationFileInitialState.hasFile);
      return;
    }

    if (resignationFilePreviewUrl) {
      URL.revokeObjectURL(resignationFilePreviewUrl);
    }
    resignationFilePreviewUrl = URL.createObjectURL(new Blob([file], { type: 'application/pdf' }));
    dropzone.classList.add('has-file');
    titleEl.textContent = file.name;
    titleEl.href = resignationFilePreviewUrl;
    titleEl.target = '_blank';
    titleEl.rel = 'noopener noreferrer';
    metaEl.textContent = sizeMB.toFixed(2) + ' MB • Klik nama file untuk preview';
    btnEl.textContent = 'Ganti File';
  }
}

$(document).on('click', '#browseBtnText', function(e) {
  e.stopPropagation();
  document.getElementById('resignationFile').click();
});

$(document).on('click', '#dropzoneArea', function(e) {
  if ($(e.target).closest('#fileTitle[href], #browseBtnText').length) {
    return;
  }
  document.getElementById('resignationFile').click();
});
$(document).on('click', '.ob-card', function(e) {
    e.preventDefault();
    var formType = $(this).data('data');

  $.ajax({
    url: "form/initial_create/EC?type=" + formType,
    type: "POST",
    dataType: "json",
    beforeSend: function () {
      Swal.fire({
        title: 'Waiting...',
        allowOutsideClick: false,
        onOpen: function () {
            Swal.showLoading();
        }
    });
    },
    success: function (response) {
      if (response.status == 1) {
        $(".textCreateForm").html("Proceed");
        Swal.fire({
          position: "top-center",
          icon: "info",
          title: response.message,
          showConfirmButton: false,
          timer: 1500,
        });
        window.location.href ="form/detail/" + response.form + "/" + response.id;
      } else {
        if (response.status == 2) {
          Swal.fire({
            position: "top-center",
            icon: "error",
            title: response.message,
            showConfirmButton: false,
            timer: 4500,
          });
          // location.reload();
        } else if (response.status == 9) {
          Swal.fire({
            position: "top-center",
            icon: "error",
            title: response.message,
            showConfirmButton: false,
            timer: 4500,
          });
          return false;
        } else {
          console.log(response);
          alert("Oops, please refresh the page and try again.");
        }
      }
    },
    error: function (response) {
      $(".textCreateForm").html("Proceed");
      Swal.fire({
        position: "top-center",
        icon: "error",
        title: "Something wrong. Please re-login and try again.",
        showConfirmButton: false,
        timer: 2000,
      });
    },
  });
});