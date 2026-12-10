<?php

namespace App\Http\Requests\Admin;

use App\Models\Article;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

class UpdateArticleRequest extends StoreArticleRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Article|null $article */
        $article = $this->route('article');

        return [
            ...parent::rules(),
            'slug' => [
                'nullable',
                'string',
                'max:200',
                'regex:/^[a-z0-9-]+$/',
                Rule::unique('articles', 'slug')->ignore($article?->id),
            ],
        ];
    }
}
