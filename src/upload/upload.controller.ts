import { Controller, Post, Delete } from '@nestjs/common';

@Controller('upload')
export class UploadController {

    @Post('image')
    uploadImage(){}

    @Post('document')
    uploadDocument(){}

    @Delete(':publicId')
    deleteFile(){}


}
