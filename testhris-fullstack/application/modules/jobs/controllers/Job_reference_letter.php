<?php
defined('BASEPATH') or exit('No direct script access allowed');

class Job_reference_letter extends Admin_Controller
{
    public function index()
    {
        if (!$this->input->is_cli_request()) {
            show_error('This job can only be run from the command line.', 403);
            return;
        }

        $lockPath = APPPATH . 'cache/job_reference_letter.lock';
        $lockHandle = fopen($lockPath, 'c');
        if ($lockHandle === false) {
            log_message('error', 'Reference letter job: unable to open the lock file.');
            echo "Unable to open the job lock file.\n";
            return;
        }

        if (!flock($lockHandle, LOCK_EX | LOCK_NB)) {
            fclose($lockHandle);
            echo "Reference letter job is already running.\n";
            return;
        }

        try {
            $sourceDirectory = '/var/www/Projects/ftpuser';
            $targetRoot = FCPATH . 'assets/documents/document_resignation';
            //ngecek apakah direktori sumber ada dan dapat dibaca
            if (!is_dir($sourceDirectory)) {
                log_message('error', 'Reference letter job: source directory is missing');
                echo "Source directory is missing \n";
                return;
            }
            if(!is_readable($sourceDirectory)){
                log_message('error', 'Reference letter job: source directory is not readable.');
                echo "Source directory is not readable.\n";
                return;
            }
            //buka direktori sumber untuk membaca isinya
            $directory = opendir($sourceDirectory);
            if ($directory === false) {
                log_message('error', 'Reference letter job: unable to open the source directory.');
                echo "Unable to open the source directory.\n";
                return;
            }

            //membaca semua file zip di direktori sumber dan menyimpannya dalam array
            $archives = array();
            while (($entryName = readdir($directory)) !== false) {
                //abaikan entri "." dan ".."
                if ($entryName === '.' || $entryName === '..') {
                    continue;
                }
                //abaikan entri yang bukan file zip atau tidak sesuai dengan pola nama file yang diharapkan
                $sourcePath = $sourceDirectory . DIRECTORY_SEPARATOR . $entryName;
                if (
                    strtolower(pathinfo($entryName, PATHINFO_EXTENSION)) !== 'zip' ||
                    !preg_match('/\AParklaring_[^_]+_([0-9]+)\.zip\z/i', $entryName, $matches) ||
                    !is_file($sourcePath) ||
                    is_link($sourcePath)
                ) {
                    continue;
                }
                //menyimpan nama file dan NIK karyawan yang sesuai dengan pola nama file
                $archives[] = array(
                    'name' => $entryName,
                    'nik' => $matches[1]
                );
            }
            closedir($directory);
            //mengurutkan array arsip berdasarkan nama file untuk memastikan urutan pemrosesan yang konsisten
            usort($archives, function ($left, $right) {
                return strcmp($left['name'], $right['name']);
            });
            
            $processed = 0;
            $failed = 0;
            //memproses setiap arsip zip yang ditemukan
            foreach ($archives as $archive) {
                //membuat jalur sumber dan target untuk arsip saat ini
                $sourcePath = $sourceDirectory . DIRECTORY_SEPARATOR . $archive['name'];
                $targetDirectory = $targetRoot . DIRECTORY_SEPARATOR . $archive['nik'];
                // $targetDirectory = $employeeDirectory . DIRECTORY_SEPARATOR . 'exit_clearance';
                //memeriksa apakah jalur sumber atau target adalah symbolic link untuk mencegah potensi masalah keamanan
                if (is_link($employeeDirectory) || is_link($targetDirectory)) {
                    log_message('error', 'Reference letter job: refusing to write through a symbolic link.');
                    $failed++;
                    continue;
                }
                //membuat direktori target jika belum ada, dengan izin 0750
                if (
                    !is_dir($targetDirectory) &&
                    !mkdir($targetDirectory, 0777, true) &&
                    !is_dir($targetDirectory)
                ) {
                    log_message('error', 'Reference letter job: unable to create a destination directory.');
                    $failed++;
                    continue;
                }

                //memeriksa apakah direktori target dapat ditulis
                if (!is_writable($targetDirectory)) {
                    log_message('error', 'Reference letter job: destination directory is not writable.');
                    $failed++;
                    continue;
                }
                //memanggil fungsi untuk mengekstrak file PDF dari arsip zip
                $filename = $this->extractPdfFiles($sourcePath, $targetDirectory);
                if ($filename === false) {
                    $failed++;
                    continue;
                }

                //memperbarui nama file surat referensi di database
                if (!$this->updateReferenceLetterFilename($archive['nik'], $filename)) {
                    $failed++;
                    continue;
                }

                if (!unlink($sourcePath)) {
                    log_message('error', 'Reference letter job: PDFs were extracted, but source archive cleanup failed.');
                    $failed++;
                    continue;
                }

                $processed++;
            }

            log_message(
                'info',
                'Reference letter job completed. Processed: ' . $processed . '; failed: ' . $failed . '.'
            );
            echo 'Reference letter job completed. Processed: ' . $processed . '; failed: ' . $failed . ".\n";
        } finally {
            flock($lockHandle, LOCK_UN);
            fclose($lockHandle);
        }
    }

    private function extractPdfFiles($archivePath, $targetDirectory)
    {
        $zip = new ZipArchive();
        if ($zip->open($archivePath) !== true) {
            log_message('error', 'Reference letter job: unable to open a ZIP archive.');
            return false;
        }

        $pdfCount = 0;
        $firstPdfFilename = null;
        $allSucceeded = true;
        $closeSucceeded = false;
        //mengekstrak semua file PDF dari arsip zip ke direktori target
        try {
            for ($index = 0; $index < $zip->numFiles; $index++) {
                $entryName = $zip->getNameIndex($index);
                if (
                    $entryName === false ||
                    substr($entryName, -1) === '/' ||
                    substr($entryName, -1) === '\\' ||
                    strtolower(pathinfo($entryName, PATHINFO_EXTENSION)) !== 'pdf'
                ) {
                    continue;
                }

                $pdfCount++;
                $fileName = basename(str_replace('\\', '/', $entryName));
                if ($fileName === '' || $fileName === '.' || $fileName === '..') {
                    log_message('error', 'Reference letter job: invalid PDF entry name in ZIP archive.');
                    $allSucceeded = false;
                    continue;
                }
                if ($firstPdfFilename === null) {
                    $firstPdfFilename = $fileName;
                }

                $targetPath = $targetDirectory . DIRECTORY_SEPARATOR . $fileName;
                $entryStream = $zip->getStream($entryName);
                if ($entryStream === false) {
                    log_message('error', 'Reference letter job: unable to read a PDF entry from ZIP archive.');
                    $allSucceeded = false;
                    continue;
                }

                $temporaryPath = tempnam($targetDirectory, '.reference-letter-');
                if ($temporaryPath === false) {
                    fclose($entryStream);
                    log_message('error', 'Reference letter job: unable to create a temporary PDF file.');
                    $allSucceeded = false;
                    continue;
                }

                $temporaryStream = fopen($temporaryPath, 'wb');
                if ($temporaryStream === false) {
                    fclose($entryStream);
                    unlink($temporaryPath);
                    log_message('error', 'Reference letter job: unable to open a temporary PDF file.');
                    $allSucceeded = false;
                    continue;
                }

                $copiedBytes = stream_copy_to_stream($entryStream, $temporaryStream);
                fclose($entryStream);
                $closedTemporaryStream = fclose($temporaryStream);

                if (
                    $copiedBytes === false ||
                    !$closedTemporaryStream
                ) {
                    unlink($temporaryPath);
                    log_message('error', 'Reference letter job: unable to extract a PDF entry.');
                    $allSucceeded = false;
                    continue;
                }

                if (!chgrp($temporaryPath, 'www-data') || !chmod($temporaryPath, 0640)) {
                    unlink($temporaryPath);
                    log_message('error', 'Reference letter job: unable to set PDF permissions for the web server.');
                    $allSucceeded = false;
                    continue;
                }

                $temporaryHash = hash_file('sha256', $temporaryPath);
                if ($temporaryHash === false) {
                    unlink($temporaryPath);
                    log_message('error', 'Reference letter job: unable to verify an extracted PDF.');
                    $allSucceeded = false;
                    continue;
                }

                if (file_exists($targetPath) || is_link($targetPath)) {
                    $existingHash = is_file($targetPath) && !is_link($targetPath)
                        ? hash_file('sha256', $targetPath)
                        : false;
                    unlink($temporaryPath);

                    if ($existingHash === false || $existingHash !== $temporaryHash) {
                        log_message('error', 'Reference letter job: a different PDF already exists at the destination.');
                        $allSucceeded = false;
                    } elseif (!chgrp($targetPath, 'www-data') || !chmod($targetPath, 0640)) {
                        log_message('error', 'Reference letter job: unable to set existing PDF permissions for the web server.');
                        $allSucceeded = false;
                    }
                    continue;
                }

                if (!link($temporaryPath, $targetPath)) {
                    unlink($temporaryPath);
                    log_message('error', 'Reference letter job: unable to publish an extracted PDF.');
                    $allSucceeded = false;
                    continue;
                }

                if (!unlink($temporaryPath)) {
                    log_message('error', 'Reference letter job: unable to remove a temporary PDF file.');
                    $allSucceeded = false;
                }
            }
        } finally {
            $closeSucceeded = $zip->close();
        }

        if (!$closeSucceeded) {
            log_message('error', 'Reference letter job: unable to close the ZIP archive cleanly.');
            $allSucceeded = false;
        }

        if ($pdfCount === 0 || !$allSucceeded) {
            if ($pdfCount === 0) {
                log_message('error', 'Reference letter job: ZIP archive contains no PDF files.');
            }
            return false;
        }

        return $firstPdfFilename;
    }

    private function updateReferenceLetterFilename($nik, $filename)
    {
        $request = $this->db
            ->select('fr.id')
            ->from('form_request fr')
            ->where('fr.employee_id', $nik)
            ->order_by('fr.id', 'DESC')
            ->limit(1)
            ->get()
            ->row_array();

        if (empty($request)) {
            log_message('error', 'Reference letter job: no exit clearance request was found for the archive NIK.');
            return false;
        }

        $updated = $this->db
            ->where('id', $request['id'])
            ->update('form_request', array('result_document' => $filename));

        if (!$updated) {
            log_message('error', 'Reference letter job: unable to update the reference letter filename.');
            return false;
        }

        return true;
    }
}
