<?php

namespace App\Helpers;

use Illuminate\Support\Str;
use App\Models\User;

class SlugHelper
{
    public static function generate(string $name): string
    {
        $slug = Str::slug($name);
        
        $baseSlug = $slug;
        $counter = 1;
        
        while (User::where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }
        
        return $slug;
    }
}
