<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class KepalaKeluargaMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->user()?->isKepalaKeluarga()) {
            abort(403, 'Hanya Kepala Keluarga yang bisa melakukan aksi ini');
        }

        return $next($request);
    }
}