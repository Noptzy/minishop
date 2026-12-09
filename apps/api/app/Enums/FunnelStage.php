<?php

namespace App\Enums;

enum FunnelStage: string
{
    case Active = 'active';
    case Available = 'available';
    case Sold = 'sold';
    case Reviewed = 'reviewed';
}
