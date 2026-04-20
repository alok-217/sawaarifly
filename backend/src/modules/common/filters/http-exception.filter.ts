import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common'
import { Request, Response } from 'express'

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<Response>()
    const request = ctx.getRequest<Request>()
    const status = exception.getStatus()
    const exceptionResponse = exception.getResponse()

    let error: string
    let code: string

    if (typeof exceptionResponse === 'string') {
      error = exceptionResponse
      code = `HTTP_${status}`
    } else if (typeof exceptionResponse === 'object') {
      const resObj = exceptionResponse as any

      // Handle our custom { success: false, error, code } format
      if (resObj.error) {
        error = resObj.error
        code = resObj.code || `HTTP_${status}`
      } else if (resObj.message) {
        error = Array.isArray(resObj.message)
          ? resObj.message.join('; ')
          : resObj.message
        code = resObj.code || `HTTP_${status}`
      } else {
        error = 'An error occurred'
        code = `HTTP_${status}`
      }
    } else {
      error = 'An error occurred'
      code = `HTTP_${status}`
    }

    response.status(status).json({
      success: false,
      error,
      code,
      path: request.url,
      timestamp: new Date().toISOString(),
    })
  }
}
