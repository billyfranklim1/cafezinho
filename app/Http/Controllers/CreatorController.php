<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CreatorController extends Controller
{
    public function show(string $slug): Response
    {
        $creator = User::where('slug', $slug)->firstOrFail();

        return Inertia::render('coffee/[slug]', [
            'creator' => [
                'id' => $creator->id,
                'name' => $creator->name,
                'slug' => $creator->slug,
                'bio' => $creator->bio,
                'avatar' => $creator->avatar ? asset('storage/' . $creator->avatar) : null,
            ],
        ]);
    }
}
