var isSubmitted = $('#is_submitted').val() === '1';

function initLastDatepicker() {
    if (!$('#last_working_date_hre').hasClass('hasDatepicker')) {
        $('#last_working_date_hr').datepicker({
            format: 'dd MM yyyy',
            autoclose: true,
            todayHighlight: true,
            startDate: new Date()
        });
    }
}

if (!isSubmitted) {
    initLastDatepicker();
}

$('#last_working_date_hr').on('changeDate', function(e) {
    var date = $(this).val();
    var formattedDate = formatLastDateIndonesia(new Date(date));
    $('#is_generated').val('0');
    $('#filename').val('');
    $('#last_working_date_hr').val(formattedDate);
    $('#generated_rl_pdf_hr').hide();
    updateGenerateButtonHr();
});

var generatedLastDate = '';

function updateGenerateButtonHr() {
    var lastDate = $('#last_working_date_hr').val();
    var $filename = $('#filename').val() !== '';
    if ($filename) {
        $('#generate_rl_hr').prop('disabled', true);
        return;
    }else{
       var canGenerate = lastDate && lastDate !== generatedLastDate;

        $('#generate_rl_hr').prop('disabled', !canGenerate); 
    }
    
}

function formatLastDateIndonesia(date) {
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


$('#generate_rl_hr').on('click', function() {
    var request_id = $('#request_id').val();
    var last_working_date = $('#last_working_date_hr').val();

    if (!last_working_date) {
        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Data',
            text: 'Please fill in the last working date.',
            timer: 5000,
            timerProgressBar: true,
        });
        return;
    }
    Swal.fire({
        title: 'Generate Resignation Letter',
        text: 'Please wait...',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    $.ajax({
        url: base_url + 'form/generate_resignation_letter',
        type: 'POST',
        data: {
            request_id: request_id,
            last_working_date: last_working_date,
            is_hr_approver: 'true'
        },
        dataType: 'json',

        success: function (response) {

            if (response.status) {

                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: 'Resignation letter generated successfully.',
                    confirmButtonText: 'Close',
                    timer: 5000,
                    timerProgressBar: true,
                });
                //reload page
                location.reload();

            } else {

                Swal.fire({
                    icon: 'error',
                    title: 'Failed',
                    text: response.message || 'Failed to generate resignation letter.',
                    timer: 5000,
                    timerProgressBar: true,
                });

            }
        },

        error: function (xhr) {

            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Something went wrong while generating the letter.',
                timer: 5000,
                timerProgressBar: true,
            });

        }
    });

});
$('#generated_rl_pdf_hr').on('click', function() {
    var filename = $('#filename').val();
    var employee_id = $('#employee_id').val();
    if (filename) {
        var url = base_url + 'form/view_resignation_letter/' + employee_id + '/' + filename;
        window.open(url, '_blank');
    }
});
$('#btn_hr_revise').on('click', function(e) {
    e.preventDefault();
    var have_note = $('#have_note').val() === '1';
    if (!have_note) {
        Swal.fire({
            icon: 'warning',
            title: 'No Notes',
            text: 'Please provide notes',
            timer: 5000,
            timerProgressBar: true,
        });
        return;
    }
    var id = $('#request_id').val();
    var lastdatehr = $('#last_working_date_hr').val();
    if(!lastdatehr){
        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Data',
            text: 'Please fill in the last working date.',
            timer: 5000,
            timerProgressBar: true,
        });
        return;
    }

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
                    status: "Revised",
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
$('#btn_hr_approve').on('click', function(e) {
    e.preventDefault();
    var id = $('#request_id').val();
    var lastdatehr = $('#last_working_date_hr').val();
    var type = $('#type').val();
    var fileInput = $('#resignationFile').get(0);
    var file = fileInput && fileInput.files[0];
    var hasExistingFile = $('#has_resignation_letter').val() === '1';
    var formData = new FormData();
    if(!lastdatehr){
        Swal.fire({
            icon: 'warning',
            title: 'Incomplete Data',
            text: 'Please fill in the last working date.',
            timer: 5000,
            timerProgressBar: true,
        });
        return;
    }
    if(type !== "RESIGN"){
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
    formData.append('id', id);
    formData.append('status', 'Approved');
    formData.append('last_date', lastdatehr);
    if (file) {
        formData.append('resignationFile', file);
    }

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
                data: formData,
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