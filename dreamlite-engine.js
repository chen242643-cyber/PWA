{
  "version": "DreamLite V9 Complete Audit",
  "createdAt": "2026-12-28T20:29:05.654Z",
  "zip": {
    "name": "Upload file.zip",
    "size": 4010413504,
    "entries": 75,
    "realFiles": 34
  },
  "counts": {
    "components": 3,
    "tensors": 1834,
    "bf16": 1834,
    "errors": 0
  },
  "configuration": {
    "model_index.json": {
      "_class_name": "DreamLiteMobilePipeline",
      "_diffusers_version": "0.37.0",
      "processor": [
        "transformers",
        "Qwen3VLProcessor"
      ],
      "scheduler": [
        "diffusers",
        "FlowMatchEulerDiscreteScheduler"
      ],
      "text_encoder": [
        "transformers",
        "Qwen3VLForConditionalGeneration"
      ],
      "tokenizer": [
        "transformers",
        "Qwen2TokenizerFast"
      ],
      "unet": [
        "dreamlite.models.unets.unet_2d_condition_mobile",
        "DreamLiteUNetModel"
      ],
      "vae": [
        "diffusers",
        "AutoencoderTiny"
      ]
    },
    "text_encoder/config.json": {
      "architectures": [
        "Qwen3VLForConditionalGeneration"
      ],
      "dtype": "bfloat16",
      "image_token_id": 151655,
      "model_type": "qwen3_vl",
      "text_config": {
        "attention_bias": false,
        "attention_dropout": 0,
        "bos_token_id": 151643,
        "dtype": "float32",
        "eos_token_id": 151645,
        "head_dim": 128,
        "hidden_act": "silu",
        "hidden_size": 2048,
        "initializer_range": 0.02,
        "intermediate_size": 6144,
        "max_position_embeddings": 262144,
        "model_type": "qwen3_vl_text",
        "num_attention_heads": 16,
        "num_hidden_layers": 28,
        "num_key_value_heads": 8,
        "rms_norm_eps": 0.000001,
        "rope_scaling": {
          "mrope_interleaved": true,
          "mrope_section": [
            24,
            20,
            20
          ],
          "rope_type": "default"
        },
        "rope_theta": 5000000,
        "tie_word_embeddings": true,
        "use_cache": true,
        "vocab_size": 151936
      },
      "tie_word_embeddings": true,
      "transformers_version": "4.57.3",
      "video_token_id": 151656,
      "vision_config": {
        "deepstack_visual_indexes": [
          5,
          11,
          17
        ],
        "depth": 24,
        "dtype": "float32",
        "hidden_act": "gelu_pytorch_tanh",
        "hidden_size": 1024,
        "in_channels": 3,
        "initializer_range": 0.02,
        "intermediate_size": 4096,
        "model_type": "qwen3_vl",
        "num_heads": 16,
        "num_position_embeddings": 2304,
        "out_hidden_size": 2048,
        "patch_size": 16,
        "spatial_merge_size": 2,
        "temporal_patch_size": 2
      },
      "vision_end_token_id": 151653,
      "vision_start_token_id": 151652
    },
    "unet/config.json": {
      "_class_name": "DreamLiteUNetModel",
      "_diffusers_version": "0.37.0",
      "_name_or_path": "models/20-40000",
      "act_fn": "silu",
      "addition_embed_type": "time",
      "addition_embed_type_num_heads": 64,
      "addition_time_embed_dim": 256,
      "attention_head_dim": [
        4,
        8,
        14
      ],
      "attention_type": "default",
      "block_out_channels": [
        256,
        512,
        896
      ],
      "center_input_sample": false,
      "class_embed_type": null,
      "class_embeddings_concat": false,
      "conv_in_kernel": 3,
      "conv_out_kernel": 3,
      "cross_attention_dim": 2304,
      "cross_attention_norm": null,
      "down_block_types": [
        "CrossAttnDownRemoveSelfAttnBlock2D",
        "CrossAttnDownRemoveSelfAttnBlock2D",
        "CrossAttnDownBlock2D"
      ],
      "downsample_padding": 1,
      "dropout": 0,
      "dual_cross_attention": false,
      "encoder_hid_dim": 2048,
      "encoder_hid_dim_type": "text_proj_rms",
      "ff_mult": 3,
      "flip_sin_to_cos": true,
      "freq_shift": 0,
      "in_channels": 4,
      "layers_per_block": 2,
      "mid_block_only_cross_attention": null,
      "mid_block_scale_factor": 1,
      "mid_block_type": "UNetMidBlock2DCrossAttn",
      "norm_eps": 0.00001,
      "norm_num_groups": 32,
      "num_attention_heads": null,
      "num_class_embeds": null,
      "num_kv_heads": 1,
      "num_mid_layers": 1,
      "only_cross_attention": false,
      "out_channels": 4,
      "projection_class_embeddings_input_dim": 512,
      "qk_norm": "rms_norm",
      "resnet_out_scale_factor": 1,
      "resnet_skip_time_act": false,
      "resnet_time_scale_shift": "default",
      "reverse_transformer_layers_per_block": null,
      "sample_size": 128,
      "time_cond_proj_dim": null,
      "time_embedding_act_fn": null,
      "time_embedding_dim": null,
      "time_embedding_type": "positional",
      "timestep_post_act": null,
      "transformer_layers_per_block": [
        1,
        2,
        4
      ],
      "up_block_types": [
        "CrossAttnUpBlock2D",
        "CrossAttnUpRemoveSelfAttnBlock2DV1",
        "UpBlock2D"
      ],
      "upcast_attention": null,
      "use_linear_projection": true,
      "use_sep_conv": true
    },
    "vae/config.json": {
      "_class_name": "AutoencoderTiny",
      "_diffusers_version": "0.37.0",
      "_name_or_path": "models/taesdxl",
      "act_fn": "relu",
      "decoder_block_out_channels": [
        64,
        64,
        64,
        64
      ],
      "encoder_block_out_channels": [
        64,
        64,
        64,
        64
      ],
      "force_upcast": false,
      "in_channels": 3,
      "latent_channels": 4,
      "latent_magnitude": 3,
      "latent_shift": 0.5,
      "num_decoder_blocks": [
        3,
        3,
        3,
        1
      ],
      "num_encoder_blocks": [
        1,
        3,
        3,
        3
      ],
      "out_channels": 3,
      "scaling_factor": 1,
      "shift_factor": 0,
      "upsample_fn": "nearest",
      "upsampling_scaling_factor": 2
    },
    "scheduler/scheduler_config.json": {
      "_class_name": "FlowMatchEulerDiscreteScheduler",
      "_diffusers_version": "0.37.0",
      "base_image_seq_len": 256,
      "base_shift": 0.5,
      "invert_sigmas": false,
      "max_image_seq_len": 4096,
      "max_shift": 1.15,
      "num_train_timesteps": 1000,
      "shift": 3,
      "shift_terminal": null,
      "stochastic_sampling": false,
      "time_shift_type": "exponential",
      "use_beta_sigmas": false,
      "use_dynamic_shifting": true,
      "use_exponential_sigmas": false,
      "use_karras_sigmas": false
    },
    "tokenizer/tokenizer_config.json": {
      "add_bos_token": false,
      "add_prefix_space": false,
      "added_tokens_decoder": {
        "151643": {
          "content": "<|endoftext|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151644": {
          "content": "<|im_start|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151645": {
          "content": "<|im_end|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151646": {
          "content": "<|object_ref_start|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151647": {
          "content": "<|object_ref_end|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151648": {
          "content": "<|box_start|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151649": {
          "content": "<|box_end|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151650": {
          "content": "<|quad_start|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151651": {
          "content": "<|quad_end|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151652": {
          "content": "<|vision_start|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151653": {
          "content": "<|vision_end|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151654": {
          "content": "<|vision_pad|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151655": {
          "content": "<|image_pad|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151656": {
          "content": "<|video_pad|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": true
        },
        "151657": {
          "content": "<tool_call>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151658": {
          "content": "</tool_call>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151659": {
          "content": "<|fim_prefix|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151660": {
          "content": "<|fim_middle|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151661": {
          "content": "<|fim_suffix|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151662": {
          "content": "<|fim_pad|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151663": {
          "content": "<|repo_name|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151664": {
          "content": "<|file_sep|>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151665": {
          "content": "<tool_response>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151666": {
          "content": "</tool_response>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151667": {
          "content": "<think>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        },
        "151668": {
          "content": "</think>",
          "lstrip": false,
          "normalized": false,
          "rstrip": false,
          "single_word": false,
          "special": false
        }
      },
      "additional_special_tokens": [
        "<|im_start|>",
        "<|im_end|>",
        "<|object_ref_start|>",
        "<|object_ref_end|>",
        "<|box_start|>",
        "<|box_end|>",
        "<|quad_start|>",
        "<|quad_end|>",
        "<|vision_start|>",
        "<|vision_end|>",
        "<|vision_pad|>",
        "<|image_pad|>",
        "<|video_pad|>"
      ],
      "bos_token": null,
      "clean_up_tokenization_spaces": false,
      "eos_token": "<|im_end|>",
      "errors": "replace",
      "extra_special_tokens": {},
      "model_max_length": 262144,
      "pad_token": "<|endoftext|>",
      "split_special_tokens": false,
      "tokenizer_class": "Qwen2Tokenizer",
      "unk_token": null
    },
    "processor/preprocessor_config.json": {
      "crop_size": null,
      "data_format": "channels_first",
      "default_to_square": true,
      "device": null,
      "disable_grouping": null,
      "do_center_crop": null,
      "do_convert_rgb": true,
      "do_normalize": true,
      "do_pad": null,
      "do_rescale": true,
      "do_resize": true,
      "image_mean": [
        0.5,
        0.5,
        0.5
      ],
      "image_processor_type": "Qwen2VLImageProcessorFast",
      "image_std": [
        0.5,
        0.5,
        0.5
      ],
      "input_data_format": null,
      "max_pixels": null,
      "merge_size": 2,
      "min_pixels": null,
      "pad_size": null,
      "patch_size": 16,
      "processor_class": "Qwen3VLProcessor",
      "resample": 3,
      "rescale_factor": 0.00392156862745098,
      "return_tensors": null,
      "size": {
        "longest_edge": 16777216,
        "shortest_edge": 65536
      },
      "temporal_patch_size": 2
    }
  },
  "architecture": {
    "pipeline": "DreamLiteMobilePipeline",
    "diffusersVersion": "0.37.0",
    "textEncoderFields": [
      {
        "path": "architectures",
        "value": [
          "Qwen3VLForConditionalGeneration"
        ]
      },
      {
        "path": "model_type",
        "value": "qwen3_vl"
      },
      {
        "path": "text_config.hidden_size",
        "value": 2048
      },
      {
        "path": "text_config.intermediate_size",
        "value": 6144
      },
      {
        "path": "text_config.model_type",
        "value": "qwen3_vl_text"
      },
      {
        "path": "text_config.num_attention_heads",
        "value": 16
      },
      {
        "path": "text_config.num_hidden_layers",
        "value": 28
      },
      {
        "path": "text_config.vocab_size",
        "value": 151936
      },
      {
        "path": "vision_config.hidden_size",
        "value": 1024
      },
      {
        "path": "vision_config.in_channels",
        "value": 3
      },
      {
        "path": "vision_config.intermediate_size",
        "value": 4096
      },
      {
        "path": "vision_config.model_type",
        "value": "qwen3_vl"
      }
    ],
    "unetFields": [
      {
        "path": "attention_head_dim",
        "value": [
          4,
          8,
          14
        ]
      },
      {
        "path": "block_out_channels",
        "value": [
          256,
          512,
          896
        ]
      },
      {
        "path": "cross_attention_dim",
        "value": 2304
      },
      {
        "path": "encoder_hid_dim",
        "value": 2048
      },
      {
        "path": "encoder_hid_dim_type",
        "value": "text_proj_rms"
      },
      {
        "path": "in_channels",
        "value": 4
      },
      {
        "path": "layers_per_block",
        "value": 2
      },
      {
        "path": "num_attention_heads",
        "value": null
      },
      {
        "path": "out_channels",
        "value": 4
      },
      {
        "path": "sample_size",
        "value": 128
      }
    ],
    "vaeFields": [
      {
        "path": "in_channels",
        "value": 3
      },
      {
        "path": "latent_channels",
        "value": 4
      },
      {
        "path": "out_channels",
        "value": 3
      },
      {
        "path": "scaling_factor",
        "value": 1
      },
      {
        "path": "shift_factor",
        "value": 0
      }
    ],
    "projection": {
      "encoder_hid_proj.0.weight": {
        "component": "unet",
        "key": "encoder_hid_proj.0.weight",
        "dtype": "BF16",
        "shape": [
          2304,
          2048
        ],
        "elements": 4718592,
        "offsetStart": 252706312,
        "offsetEnd": 262143496,
        "bytes": 9437184,
        "expectedBytes": 9437184,
        "valid": true
      },
      "encoder_hid_proj.0.bias": {
        "component": "unet",
        "key": "encoder_hid_proj.0.bias",
        "dtype": "BF16",
        "shape": [
          2304
        ],
        "elements": 2304,
        "offsetStart": 252701704,
        "offsetEnd": 252706312,
        "bytes": 4608,
        "expectedBytes": 4608,
        "valid": true
      },
      "encoder_hid_proj.1.weight": {
        "component": "unet",
        "key": "encoder_hid_proj.1.weight",
        "dtype": "BF16",
        "shape": [
          2304
        ],
        "elements": 2304,
        "offsetStart": 262143496,
        "offsetEnd": 262148104,
        "bytes": 4608,
        "expectedBytes": 4608,
        "valid": true
      }
    },
    "attention": {
      "self": {
        "q": 24,
        "k": 24,
        "v": 24,
        "out": 48
      },
      "cross": {
        "q": 36,
        "k": 36,
        "v": 36,
        "out": 72
      },
      "other": 120
    },
    "textHiddenSizeCandidates": [
      2048,
      1024
    ],
    "encoderHiddenDim": 2048,
    "crossAttentionDim": 2304,
    "projectionCompatible": true,
    "vaeLatentChannels": 4,
    "gpuWeightTransfer": {
      "bytes": 2048,
      "verified": true
    }
  },
  "loaderMap": {
    "text_encoder": {
      "file": "text_encoder/model.safetensors",
      "zipMethod": 8,
      "compressedSize": 3380162634,
      "uncompressedSize": 4255140312,
      "headerLength": 76240,
      "dataBytes": 4255064064,
      "tensorCount": 625,
      "tensors": [
        {
          "component": "text_encoder",
          "key": "model.language_model.embed_tokens.weight",
          "dtype": "BF16",
          "shape": [
            151936,
            2048
          ],
          "elements": 311164928,
          "offsetStart": 0,
          "offsetEnd": 622329856,
          "bytes": 622329856,
          "expectedBytes": 622329856,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 622329856,
          "offsetEnd": 622333952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 622333952,
          "offsetEnd": 647499776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 647499776,
          "offsetEnd": 672665600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 672665600,
          "offsetEnd": 697831424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 697831424,
          "offsetEnd": 697835520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 697835520,
          "offsetEnd": 697835776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 697835776,
          "offsetEnd": 702030080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 702030080,
          "offsetEnd": 710418688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 710418688,
          "offsetEnd": 710418944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 710418944,
          "offsetEnd": 718807552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.0.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 718807552,
          "offsetEnd": 723001856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 723001856,
          "offsetEnd": 723005952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 723005952,
          "offsetEnd": 748171776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 748171776,
          "offsetEnd": 773337600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 773337600,
          "offsetEnd": 798503424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 798503424,
          "offsetEnd": 798507520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 798507520,
          "offsetEnd": 798507776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 798507776,
          "offsetEnd": 802702080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 802702080,
          "offsetEnd": 811090688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 811090688,
          "offsetEnd": 811090944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 811090944,
          "offsetEnd": 819479552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.1.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 819479552,
          "offsetEnd": 823673856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 823673856,
          "offsetEnd": 823677952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 823677952,
          "offsetEnd": 848843776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 848843776,
          "offsetEnd": 874009600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 874009600,
          "offsetEnd": 899175424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 899175424,
          "offsetEnd": 899179520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 899179520,
          "offsetEnd": 899179776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 899179776,
          "offsetEnd": 903374080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 903374080,
          "offsetEnd": 911762688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 911762688,
          "offsetEnd": 911762944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 911762944,
          "offsetEnd": 920151552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.10.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 920151552,
          "offsetEnd": 924345856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 924345856,
          "offsetEnd": 924349952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 924349952,
          "offsetEnd": 949515776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 949515776,
          "offsetEnd": 974681600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 974681600,
          "offsetEnd": 999847424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 999847424,
          "offsetEnd": 999851520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 999851520,
          "offsetEnd": 999851776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 999851776,
          "offsetEnd": 1004046080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1004046080,
          "offsetEnd": 1012434688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1012434688,
          "offsetEnd": 1012434944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1012434944,
          "offsetEnd": 1020823552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.11.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1020823552,
          "offsetEnd": 1025017856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1025017856,
          "offsetEnd": 1025021952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1025021952,
          "offsetEnd": 1050187776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1050187776,
          "offsetEnd": 1075353600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1075353600,
          "offsetEnd": 1100519424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1100519424,
          "offsetEnd": 1100523520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1100523520,
          "offsetEnd": 1100523776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1100523776,
          "offsetEnd": 1104718080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1104718080,
          "offsetEnd": 1113106688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1113106688,
          "offsetEnd": 1113106944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1113106944,
          "offsetEnd": 1121495552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.12.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1121495552,
          "offsetEnd": 1125689856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1125689856,
          "offsetEnd": 1125693952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1125693952,
          "offsetEnd": 1150859776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1150859776,
          "offsetEnd": 1176025600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1176025600,
          "offsetEnd": 1201191424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1201191424,
          "offsetEnd": 1201195520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1201195520,
          "offsetEnd": 1201195776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1201195776,
          "offsetEnd": 1205390080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1205390080,
          "offsetEnd": 1213778688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1213778688,
          "offsetEnd": 1213778944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1213778944,
          "offsetEnd": 1222167552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.13.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1222167552,
          "offsetEnd": 1226361856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1226361856,
          "offsetEnd": 1226365952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1226365952,
          "offsetEnd": 1251531776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1251531776,
          "offsetEnd": 1276697600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1276697600,
          "offsetEnd": 1301863424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1301863424,
          "offsetEnd": 1301867520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1301867520,
          "offsetEnd": 1301867776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1301867776,
          "offsetEnd": 1306062080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1306062080,
          "offsetEnd": 1314450688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1314450688,
          "offsetEnd": 1314450944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1314450944,
          "offsetEnd": 1322839552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.14.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1322839552,
          "offsetEnd": 1327033856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1327033856,
          "offsetEnd": 1327037952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1327037952,
          "offsetEnd": 1352203776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1352203776,
          "offsetEnd": 1377369600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1377369600,
          "offsetEnd": 1402535424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1402535424,
          "offsetEnd": 1402539520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1402539520,
          "offsetEnd": 1402539776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1402539776,
          "offsetEnd": 1406734080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1406734080,
          "offsetEnd": 1415122688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1415122688,
          "offsetEnd": 1415122944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1415122944,
          "offsetEnd": 1423511552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.15.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1423511552,
          "offsetEnd": 1427705856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1427705856,
          "offsetEnd": 1427709952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1427709952,
          "offsetEnd": 1452875776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1452875776,
          "offsetEnd": 1478041600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1478041600,
          "offsetEnd": 1503207424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1503207424,
          "offsetEnd": 1503211520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1503211520,
          "offsetEnd": 1503211776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1503211776,
          "offsetEnd": 1507406080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1507406080,
          "offsetEnd": 1515794688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1515794688,
          "offsetEnd": 1515794944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1515794944,
          "offsetEnd": 1524183552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.16.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1524183552,
          "offsetEnd": 1528377856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1528377856,
          "offsetEnd": 1528381952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1528381952,
          "offsetEnd": 1553547776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1553547776,
          "offsetEnd": 1578713600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1578713600,
          "offsetEnd": 1603879424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1603879424,
          "offsetEnd": 1603883520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1603883520,
          "offsetEnd": 1603883776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1603883776,
          "offsetEnd": 1608078080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1608078080,
          "offsetEnd": 1616466688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1616466688,
          "offsetEnd": 1616466944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1616466944,
          "offsetEnd": 1624855552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.17.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1624855552,
          "offsetEnd": 1629049856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1629049856,
          "offsetEnd": 1629053952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1629053952,
          "offsetEnd": 1654219776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1654219776,
          "offsetEnd": 1679385600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1679385600,
          "offsetEnd": 1704551424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1704551424,
          "offsetEnd": 1704555520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1704555520,
          "offsetEnd": 1704555776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1704555776,
          "offsetEnd": 1708750080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1708750080,
          "offsetEnd": 1717138688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1717138688,
          "offsetEnd": 1717138944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1717138944,
          "offsetEnd": 1725527552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.18.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1725527552,
          "offsetEnd": 1729721856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1729721856,
          "offsetEnd": 1729725952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1729725952,
          "offsetEnd": 1754891776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1754891776,
          "offsetEnd": 1780057600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1780057600,
          "offsetEnd": 1805223424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1805223424,
          "offsetEnd": 1805227520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1805227520,
          "offsetEnd": 1805227776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1805227776,
          "offsetEnd": 1809422080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1809422080,
          "offsetEnd": 1817810688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1817810688,
          "offsetEnd": 1817810944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1817810944,
          "offsetEnd": 1826199552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.19.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1826199552,
          "offsetEnd": 1830393856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1830393856,
          "offsetEnd": 1830397952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1830397952,
          "offsetEnd": 1855563776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1855563776,
          "offsetEnd": 1880729600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1880729600,
          "offsetEnd": 1905895424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1905895424,
          "offsetEnd": 1905899520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1905899520,
          "offsetEnd": 1905899776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1905899776,
          "offsetEnd": 1910094080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1910094080,
          "offsetEnd": 1918482688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 1918482688,
          "offsetEnd": 1918482944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 1918482944,
          "offsetEnd": 1926871552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.2.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 1926871552,
          "offsetEnd": 1931065856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 1931065856,
          "offsetEnd": 1931069952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 1931069952,
          "offsetEnd": 1956235776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1956235776,
          "offsetEnd": 1981401600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 1981401600,
          "offsetEnd": 2006567424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2006567424,
          "offsetEnd": 2006571520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2006571520,
          "offsetEnd": 2006571776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2006571776,
          "offsetEnd": 2010766080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2010766080,
          "offsetEnd": 2019154688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2019154688,
          "offsetEnd": 2019154944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2019154944,
          "offsetEnd": 2027543552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.20.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2027543552,
          "offsetEnd": 2031737856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2031737856,
          "offsetEnd": 2031741952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2031741952,
          "offsetEnd": 2056907776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2056907776,
          "offsetEnd": 2082073600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2082073600,
          "offsetEnd": 2107239424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2107239424,
          "offsetEnd": 2107243520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2107243520,
          "offsetEnd": 2107243776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2107243776,
          "offsetEnd": 2111438080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2111438080,
          "offsetEnd": 2119826688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2119826688,
          "offsetEnd": 2119826944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2119826944,
          "offsetEnd": 2128215552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.21.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2128215552,
          "offsetEnd": 2132409856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2132409856,
          "offsetEnd": 2132413952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2132413952,
          "offsetEnd": 2157579776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2157579776,
          "offsetEnd": 2182745600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2182745600,
          "offsetEnd": 2207911424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2207911424,
          "offsetEnd": 2207915520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2207915520,
          "offsetEnd": 2207915776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2207915776,
          "offsetEnd": 2212110080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2212110080,
          "offsetEnd": 2220498688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2220498688,
          "offsetEnd": 2220498944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2220498944,
          "offsetEnd": 2228887552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.22.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2228887552,
          "offsetEnd": 2233081856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2233081856,
          "offsetEnd": 2233085952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2233085952,
          "offsetEnd": 2258251776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2258251776,
          "offsetEnd": 2283417600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2283417600,
          "offsetEnd": 2308583424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2308583424,
          "offsetEnd": 2308587520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2308587520,
          "offsetEnd": 2308587776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2308587776,
          "offsetEnd": 2312782080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2312782080,
          "offsetEnd": 2321170688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2321170688,
          "offsetEnd": 2321170944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2321170944,
          "offsetEnd": 2329559552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.23.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2329559552,
          "offsetEnd": 2333753856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2333753856,
          "offsetEnd": 2333757952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2333757952,
          "offsetEnd": 2358923776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2358923776,
          "offsetEnd": 2384089600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2384089600,
          "offsetEnd": 2409255424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2409255424,
          "offsetEnd": 2409259520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2409259520,
          "offsetEnd": 2409259776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2409259776,
          "offsetEnd": 2413454080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2413454080,
          "offsetEnd": 2421842688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2421842688,
          "offsetEnd": 2421842944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2421842944,
          "offsetEnd": 2430231552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.24.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2430231552,
          "offsetEnd": 2434425856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2434425856,
          "offsetEnd": 2434429952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2434429952,
          "offsetEnd": 2459595776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2459595776,
          "offsetEnd": 2484761600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2484761600,
          "offsetEnd": 2509927424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2509927424,
          "offsetEnd": 2509931520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2509931520,
          "offsetEnd": 2509931776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2509931776,
          "offsetEnd": 2514126080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2514126080,
          "offsetEnd": 2522514688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2522514688,
          "offsetEnd": 2522514944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2522514944,
          "offsetEnd": 2530903552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.25.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2530903552,
          "offsetEnd": 2535097856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2535097856,
          "offsetEnd": 2535101952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2535101952,
          "offsetEnd": 2560267776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2560267776,
          "offsetEnd": 2585433600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2585433600,
          "offsetEnd": 2610599424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2610599424,
          "offsetEnd": 2610603520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2610603520,
          "offsetEnd": 2610603776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2610603776,
          "offsetEnd": 2614798080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2614798080,
          "offsetEnd": 2623186688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2623186688,
          "offsetEnd": 2623186944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2623186944,
          "offsetEnd": 2631575552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.26.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2631575552,
          "offsetEnd": 2635769856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2635769856,
          "offsetEnd": 2635773952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2635773952,
          "offsetEnd": 2660939776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2660939776,
          "offsetEnd": 2686105600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2686105600,
          "offsetEnd": 2711271424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2711271424,
          "offsetEnd": 2711275520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2711275520,
          "offsetEnd": 2711275776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2711275776,
          "offsetEnd": 2715470080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2715470080,
          "offsetEnd": 2723858688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2723858688,
          "offsetEnd": 2723858944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2723858944,
          "offsetEnd": 2732247552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.27.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2732247552,
          "offsetEnd": 2736441856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2736441856,
          "offsetEnd": 2736445952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2736445952,
          "offsetEnd": 2761611776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2761611776,
          "offsetEnd": 2786777600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2786777600,
          "offsetEnd": 2811943424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2811943424,
          "offsetEnd": 2811947520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2811947520,
          "offsetEnd": 2811947776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2811947776,
          "offsetEnd": 2816142080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2816142080,
          "offsetEnd": 2824530688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2824530688,
          "offsetEnd": 2824530944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2824530944,
          "offsetEnd": 2832919552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.3.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2832919552,
          "offsetEnd": 2837113856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2837113856,
          "offsetEnd": 2837117952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2837117952,
          "offsetEnd": 2862283776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2862283776,
          "offsetEnd": 2887449600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2887449600,
          "offsetEnd": 2912615424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2912615424,
          "offsetEnd": 2912619520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2912619520,
          "offsetEnd": 2912619776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2912619776,
          "offsetEnd": 2916814080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2916814080,
          "offsetEnd": 2925202688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 2925202688,
          "offsetEnd": 2925202944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 2925202944,
          "offsetEnd": 2933591552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.4.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 2933591552,
          "offsetEnd": 2937785856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 2937785856,
          "offsetEnd": 2937789952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 2937789952,
          "offsetEnd": 2962955776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2962955776,
          "offsetEnd": 2988121600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 2988121600,
          "offsetEnd": 3013287424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3013287424,
          "offsetEnd": 3013291520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3013291520,
          "offsetEnd": 3013291776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3013291776,
          "offsetEnd": 3017486080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3017486080,
          "offsetEnd": 3025874688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3025874688,
          "offsetEnd": 3025874944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3025874944,
          "offsetEnd": 3034263552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.5.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3034263552,
          "offsetEnd": 3038457856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3038457856,
          "offsetEnd": 3038461952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 3038461952,
          "offsetEnd": 3063627776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 3063627776,
          "offsetEnd": 3088793600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 3088793600,
          "offsetEnd": 3113959424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3113959424,
          "offsetEnd": 3113963520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3113963520,
          "offsetEnd": 3113963776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3113963776,
          "offsetEnd": 3118158080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3118158080,
          "offsetEnd": 3126546688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3126546688,
          "offsetEnd": 3126546944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3126546944,
          "offsetEnd": 3134935552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.6.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3134935552,
          "offsetEnd": 3139129856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3139129856,
          "offsetEnd": 3139133952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 3139133952,
          "offsetEnd": 3164299776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 3164299776,
          "offsetEnd": 3189465600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 3189465600,
          "offsetEnd": 3214631424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3214631424,
          "offsetEnd": 3214635520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3214635520,
          "offsetEnd": 3214635776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3214635776,
          "offsetEnd": 3218830080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3218830080,
          "offsetEnd": 3227218688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3227218688,
          "offsetEnd": 3227218944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3227218944,
          "offsetEnd": 3235607552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.7.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3235607552,
          "offsetEnd": 3239801856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3239801856,
          "offsetEnd": 3239805952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 3239805952,
          "offsetEnd": 3264971776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 3264971776,
          "offsetEnd": 3290137600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 3290137600,
          "offsetEnd": 3315303424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3315303424,
          "offsetEnd": 3315307520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3315307520,
          "offsetEnd": 3315307776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3315307776,
          "offsetEnd": 3319502080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3319502080,
          "offsetEnd": 3327890688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3327890688,
          "offsetEnd": 3327890944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3327890944,
          "offsetEnd": 3336279552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.8.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3336279552,
          "offsetEnd": 3340473856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.input_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3340473856,
          "offsetEnd": 3340477952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.mlp.down_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            6144
          ],
          "elements": 12582912,
          "offsetStart": 3340477952,
          "offsetEnd": 3365643776,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.mlp.gate_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 3365643776,
          "offsetEnd": 3390809600,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.mlp.up_proj.weight",
          "dtype": "BF16",
          "shape": [
            6144,
            2048
          ],
          "elements": 12582912,
          "offsetStart": 3390809600,
          "offsetEnd": 3415975424,
          "bytes": 25165824,
          "expectedBytes": 25165824,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.post_attention_layernorm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3415975424,
          "offsetEnd": 3415979520,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.self_attn.k_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3415979520,
          "offsetEnd": 3415979776,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.self_attn.k_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3415979776,
          "offsetEnd": 3420174080,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.self_attn.o_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3420174080,
          "offsetEnd": 3428562688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.self_attn.q_norm.weight",
          "dtype": "BF16",
          "shape": [
            128
          ],
          "elements": 128,
          "offsetStart": 3428562688,
          "offsetEnd": 3428562944,
          "bytes": 256,
          "expectedBytes": 256,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.self_attn.q_proj.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            2048
          ],
          "elements": 4194304,
          "offsetStart": 3428562944,
          "offsetEnd": 3436951552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.layers.9.self_attn.v_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            2048
          ],
          "elements": 2097152,
          "offsetStart": 3436951552,
          "offsetEnd": 3441145856,
          "bytes": 4194304,
          "expectedBytes": 4194304,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.language_model.norm.weight",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 3441145856,
          "offsetEnd": 3441149952,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3441149952,
          "offsetEnd": 3441152000,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3441152000,
          "offsetEnd": 3443249152,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3443249152,
          "offsetEnd": 3443255296,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3443255296,
          "offsetEnd": 3449546752,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3449546752,
          "offsetEnd": 3449554944,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3449554944,
          "offsetEnd": 3457943552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3457943552,
          "offsetEnd": 3457945600,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3457945600,
          "offsetEnd": 3466334208,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3466334208,
          "offsetEnd": 3466336256,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3466336256,
          "offsetEnd": 3466338304,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3466338304,
          "offsetEnd": 3466340352,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3466340352,
          "offsetEnd": 3466342400,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3466342400,
          "offsetEnd": 3466344448,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3466344448,
          "offsetEnd": 3468441600,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3468441600,
          "offsetEnd": 3468447744,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3468447744,
          "offsetEnd": 3474739200,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3474739200,
          "offsetEnd": 3474747392,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3474747392,
          "offsetEnd": 3483136000,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3483136000,
          "offsetEnd": 3483138048,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3483138048,
          "offsetEnd": 3491526656,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3491526656,
          "offsetEnd": 3491528704,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3491528704,
          "offsetEnd": 3491530752,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3491530752,
          "offsetEnd": 3491532800,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3491532800,
          "offsetEnd": 3491534848,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3491534848,
          "offsetEnd": 3491536896,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3491536896,
          "offsetEnd": 3493634048,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3493634048,
          "offsetEnd": 3493640192,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3493640192,
          "offsetEnd": 3499931648,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3499931648,
          "offsetEnd": 3499939840,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3499939840,
          "offsetEnd": 3508328448,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3508328448,
          "offsetEnd": 3508330496,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3508330496,
          "offsetEnd": 3516719104,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3516719104,
          "offsetEnd": 3516721152,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3516721152,
          "offsetEnd": 3516723200,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3516723200,
          "offsetEnd": 3516725248,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.10.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3516725248,
          "offsetEnd": 3516727296,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3516727296,
          "offsetEnd": 3516729344,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3516729344,
          "offsetEnd": 3518826496,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3518826496,
          "offsetEnd": 3518832640,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3518832640,
          "offsetEnd": 3525124096,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3525124096,
          "offsetEnd": 3525132288,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3525132288,
          "offsetEnd": 3533520896,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3533520896,
          "offsetEnd": 3533522944,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3533522944,
          "offsetEnd": 3541911552,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3541911552,
          "offsetEnd": 3541913600,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3541913600,
          "offsetEnd": 3541915648,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3541915648,
          "offsetEnd": 3541917696,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.11.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3541917696,
          "offsetEnd": 3541919744,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3541919744,
          "offsetEnd": 3541921792,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3541921792,
          "offsetEnd": 3544018944,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3544018944,
          "offsetEnd": 3544025088,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3544025088,
          "offsetEnd": 3550316544,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3550316544,
          "offsetEnd": 3550324736,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3550324736,
          "offsetEnd": 3558713344,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3558713344,
          "offsetEnd": 3558715392,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3558715392,
          "offsetEnd": 3567104000,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3567104000,
          "offsetEnd": 3567106048,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3567106048,
          "offsetEnd": 3567108096,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3567108096,
          "offsetEnd": 3567110144,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.12.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3567110144,
          "offsetEnd": 3567112192,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3567112192,
          "offsetEnd": 3567114240,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3567114240,
          "offsetEnd": 3569211392,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3569211392,
          "offsetEnd": 3569217536,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3569217536,
          "offsetEnd": 3575508992,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3575508992,
          "offsetEnd": 3575517184,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3575517184,
          "offsetEnd": 3583905792,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3583905792,
          "offsetEnd": 3583907840,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3583907840,
          "offsetEnd": 3592296448,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3592296448,
          "offsetEnd": 3592298496,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3592298496,
          "offsetEnd": 3592300544,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3592300544,
          "offsetEnd": 3592302592,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.13.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3592302592,
          "offsetEnd": 3592304640,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3592304640,
          "offsetEnd": 3592306688,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3592306688,
          "offsetEnd": 3594403840,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3594403840,
          "offsetEnd": 3594409984,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3594409984,
          "offsetEnd": 3600701440,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3600701440,
          "offsetEnd": 3600709632,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3600709632,
          "offsetEnd": 3609098240,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3609098240,
          "offsetEnd": 3609100288,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3609100288,
          "offsetEnd": 3617488896,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3617488896,
          "offsetEnd": 3617490944,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3617490944,
          "offsetEnd": 3617492992,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3617492992,
          "offsetEnd": 3617495040,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.14.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3617495040,
          "offsetEnd": 3617497088,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3617497088,
          "offsetEnd": 3617499136,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3617499136,
          "offsetEnd": 3619596288,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3619596288,
          "offsetEnd": 3619602432,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3619602432,
          "offsetEnd": 3625893888,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3625893888,
          "offsetEnd": 3625902080,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3625902080,
          "offsetEnd": 3634290688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3634290688,
          "offsetEnd": 3634292736,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3634292736,
          "offsetEnd": 3642681344,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3642681344,
          "offsetEnd": 3642683392,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3642683392,
          "offsetEnd": 3642685440,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3642685440,
          "offsetEnd": 3642687488,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.15.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3642687488,
          "offsetEnd": 3642689536,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3642689536,
          "offsetEnd": 3642691584,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3642691584,
          "offsetEnd": 3644788736,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3644788736,
          "offsetEnd": 3644794880,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3644794880,
          "offsetEnd": 3651086336,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3651086336,
          "offsetEnd": 3651094528,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3651094528,
          "offsetEnd": 3659483136,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3659483136,
          "offsetEnd": 3659485184,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3659485184,
          "offsetEnd": 3667873792,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3667873792,
          "offsetEnd": 3667875840,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3667875840,
          "offsetEnd": 3667877888,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3667877888,
          "offsetEnd": 3667879936,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.16.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3667879936,
          "offsetEnd": 3667881984,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3667881984,
          "offsetEnd": 3667884032,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3667884032,
          "offsetEnd": 3669981184,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3669981184,
          "offsetEnd": 3669987328,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3669987328,
          "offsetEnd": 3676278784,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3676278784,
          "offsetEnd": 3676286976,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3676286976,
          "offsetEnd": 3684675584,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3684675584,
          "offsetEnd": 3684677632,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3684677632,
          "offsetEnd": 3693066240,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3693066240,
          "offsetEnd": 3693068288,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3693068288,
          "offsetEnd": 3693070336,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3693070336,
          "offsetEnd": 3693072384,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.17.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3693072384,
          "offsetEnd": 3693074432,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3693074432,
          "offsetEnd": 3693076480,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3693076480,
          "offsetEnd": 3695173632,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3695173632,
          "offsetEnd": 3695179776,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3695179776,
          "offsetEnd": 3701471232,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3701471232,
          "offsetEnd": 3701479424,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3701479424,
          "offsetEnd": 3709868032,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3709868032,
          "offsetEnd": 3709870080,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3709870080,
          "offsetEnd": 3718258688,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3718258688,
          "offsetEnd": 3718260736,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3718260736,
          "offsetEnd": 3718262784,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3718262784,
          "offsetEnd": 3718264832,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.18.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3718264832,
          "offsetEnd": 3718266880,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3718266880,
          "offsetEnd": 3718268928,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3718268928,
          "offsetEnd": 3720366080,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3720366080,
          "offsetEnd": 3720372224,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3720372224,
          "offsetEnd": 3726663680,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3726663680,
          "offsetEnd": 3726671872,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3726671872,
          "offsetEnd": 3735060480,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3735060480,
          "offsetEnd": 3735062528,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3735062528,
          "offsetEnd": 3743451136,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3743451136,
          "offsetEnd": 3743453184,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3743453184,
          "offsetEnd": 3743455232,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3743455232,
          "offsetEnd": 3743457280,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.19.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3743457280,
          "offsetEnd": 3743459328,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3743459328,
          "offsetEnd": 3743461376,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3743461376,
          "offsetEnd": 3745558528,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3745558528,
          "offsetEnd": 3745564672,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3745564672,
          "offsetEnd": 3751856128,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3751856128,
          "offsetEnd": 3751864320,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3751864320,
          "offsetEnd": 3760252928,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3760252928,
          "offsetEnd": 3760254976,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3760254976,
          "offsetEnd": 3768643584,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3768643584,
          "offsetEnd": 3768645632,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3768645632,
          "offsetEnd": 3768647680,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3768647680,
          "offsetEnd": 3768649728,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3768649728,
          "offsetEnd": 3768651776,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3768651776,
          "offsetEnd": 3768653824,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3768653824,
          "offsetEnd": 3770750976,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3770750976,
          "offsetEnd": 3770757120,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3770757120,
          "offsetEnd": 3777048576,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3777048576,
          "offsetEnd": 3777056768,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3777056768,
          "offsetEnd": 3785445376,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3785445376,
          "offsetEnd": 3785447424,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3785447424,
          "offsetEnd": 3793836032,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3793836032,
          "offsetEnd": 3793838080,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3793838080,
          "offsetEnd": 3793840128,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3793840128,
          "offsetEnd": 3793842176,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.20.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3793842176,
          "offsetEnd": 3793844224,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3793844224,
          "offsetEnd": 3793846272,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3793846272,
          "offsetEnd": 3795943424,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3795943424,
          "offsetEnd": 3795949568,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3795949568,
          "offsetEnd": 3802241024,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3802241024,
          "offsetEnd": 3802249216,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3802249216,
          "offsetEnd": 3810637824,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3810637824,
          "offsetEnd": 3810639872,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3810639872,
          "offsetEnd": 3819028480,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3819028480,
          "offsetEnd": 3819030528,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3819030528,
          "offsetEnd": 3819032576,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3819032576,
          "offsetEnd": 3819034624,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.21.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3819034624,
          "offsetEnd": 3819036672,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3819036672,
          "offsetEnd": 3819038720,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3819038720,
          "offsetEnd": 3821135872,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3821135872,
          "offsetEnd": 3821142016,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3821142016,
          "offsetEnd": 3827433472,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3827433472,
          "offsetEnd": 3827441664,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3827441664,
          "offsetEnd": 3835830272,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3835830272,
          "offsetEnd": 3835832320,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3835832320,
          "offsetEnd": 3844220928,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3844220928,
          "offsetEnd": 3844222976,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3844222976,
          "offsetEnd": 3844225024,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3844225024,
          "offsetEnd": 3844227072,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.22.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3844227072,
          "offsetEnd": 3844229120,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3844229120,
          "offsetEnd": 3844231168,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3844231168,
          "offsetEnd": 3846328320,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3846328320,
          "offsetEnd": 3846334464,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3846334464,
          "offsetEnd": 3852625920,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3852625920,
          "offsetEnd": 3852634112,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3852634112,
          "offsetEnd": 3861022720,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3861022720,
          "offsetEnd": 3861024768,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3861024768,
          "offsetEnd": 3869413376,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3869413376,
          "offsetEnd": 3869415424,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3869415424,
          "offsetEnd": 3869417472,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3869417472,
          "offsetEnd": 3869419520,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.23.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3869419520,
          "offsetEnd": 3869421568,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3869421568,
          "offsetEnd": 3869423616,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3869423616,
          "offsetEnd": 3871520768,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3871520768,
          "offsetEnd": 3871526912,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3871526912,
          "offsetEnd": 3877818368,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3877818368,
          "offsetEnd": 3877826560,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3877826560,
          "offsetEnd": 3886215168,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3886215168,
          "offsetEnd": 3886217216,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3886217216,
          "offsetEnd": 3894605824,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3894605824,
          "offsetEnd": 3894607872,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3894607872,
          "offsetEnd": 3894609920,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3894609920,
          "offsetEnd": 3894611968,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.3.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3894611968,
          "offsetEnd": 3894614016,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3894614016,
          "offsetEnd": 3894616064,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3894616064,
          "offsetEnd": 3896713216,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3896713216,
          "offsetEnd": 3896719360,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3896719360,
          "offsetEnd": 3903010816,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3903010816,
          "offsetEnd": 3903019008,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3903019008,
          "offsetEnd": 3911407616,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3911407616,
          "offsetEnd": 3911409664,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3911409664,
          "offsetEnd": 3919798272,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3919798272,
          "offsetEnd": 3919800320,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3919800320,
          "offsetEnd": 3919802368,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3919802368,
          "offsetEnd": 3919804416,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.4.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3919804416,
          "offsetEnd": 3919806464,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3919806464,
          "offsetEnd": 3919808512,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3919808512,
          "offsetEnd": 3921905664,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3921905664,
          "offsetEnd": 3921911808,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3921911808,
          "offsetEnd": 3928203264,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3928203264,
          "offsetEnd": 3928211456,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3928211456,
          "offsetEnd": 3936600064,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3936600064,
          "offsetEnd": 3936602112,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3936602112,
          "offsetEnd": 3944990720,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3944990720,
          "offsetEnd": 3944992768,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3944992768,
          "offsetEnd": 3944994816,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3944994816,
          "offsetEnd": 3944996864,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.5.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3944996864,
          "offsetEnd": 3944998912,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3944998912,
          "offsetEnd": 3945000960,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3945000960,
          "offsetEnd": 3947098112,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3947098112,
          "offsetEnd": 3947104256,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3947104256,
          "offsetEnd": 3953395712,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3953395712,
          "offsetEnd": 3953403904,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3953403904,
          "offsetEnd": 3961792512,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3961792512,
          "offsetEnd": 3961794560,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3961794560,
          "offsetEnd": 3970183168,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3970183168,
          "offsetEnd": 3970185216,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3970185216,
          "offsetEnd": 3970187264,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3970187264,
          "offsetEnd": 3970189312,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.6.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3970189312,
          "offsetEnd": 3970191360,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3970191360,
          "offsetEnd": 3970193408,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3970193408,
          "offsetEnd": 3972290560,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3972290560,
          "offsetEnd": 3972296704,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3972296704,
          "offsetEnd": 3978588160,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 3978588160,
          "offsetEnd": 3978596352,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 3978596352,
          "offsetEnd": 3986984960,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3986984960,
          "offsetEnd": 3986987008,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 3986987008,
          "offsetEnd": 3995375616,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3995375616,
          "offsetEnd": 3995377664,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3995377664,
          "offsetEnd": 3995379712,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3995379712,
          "offsetEnd": 3995381760,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.7.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3995381760,
          "offsetEnd": 3995383808,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 3995383808,
          "offsetEnd": 3995385856,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 3995385856,
          "offsetEnd": 3997483008,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 3997483008,
          "offsetEnd": 3997489152,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 3997489152,
          "offsetEnd": 4003780608,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4003780608,
          "offsetEnd": 4003788800,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 4003788800,
          "offsetEnd": 4012177408,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4012177408,
          "offsetEnd": 4012179456,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 4012179456,
          "offsetEnd": 4020568064,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4020568064,
          "offsetEnd": 4020570112,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4020570112,
          "offsetEnd": 4020572160,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4020572160,
          "offsetEnd": 4020574208,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.8.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4020574208,
          "offsetEnd": 4020576256,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.attn.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4020576256,
          "offsetEnd": 4020578304,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.attn.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 4020578304,
          "offsetEnd": 4022675456,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.attn.qkv.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 4022675456,
          "offsetEnd": 4022681600,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.attn.qkv.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            1024
          ],
          "elements": 3145728,
          "offsetStart": 4022681600,
          "offsetEnd": 4028973056,
          "bytes": 6291456,
          "expectedBytes": 6291456,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.mlp.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4028973056,
          "offsetEnd": 4028981248,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.mlp.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            1024
          ],
          "elements": 4194304,
          "offsetStart": 4028981248,
          "offsetEnd": 4037369856,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.mlp.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4037369856,
          "offsetEnd": 4037371904,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.mlp.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            4096
          ],
          "elements": 4194304,
          "offsetStart": 4037371904,
          "offsetEnd": 4045760512,
          "bytes": 8388608,
          "expectedBytes": 8388608,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4045760512,
          "offsetEnd": 4045762560,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4045762560,
          "offsetEnd": 4045764608,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4045764608,
          "offsetEnd": 4045766656,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.blocks.9.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4045766656,
          "offsetEnd": 4045768704,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.0.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4045768704,
          "offsetEnd": 4045776896,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.0.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            4096
          ],
          "elements": 16777216,
          "offsetStart": 4045776896,
          "offsetEnd": 4079331328,
          "bytes": 33554432,
          "expectedBytes": 33554432,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.0.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 4079331328,
          "offsetEnd": 4079335424,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.0.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            4096
          ],
          "elements": 8388608,
          "offsetStart": 4079335424,
          "offsetEnd": 4096112640,
          "bytes": 16777216,
          "expectedBytes": 16777216,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.0.norm.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4096112640,
          "offsetEnd": 4096120832,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.0.norm.weight",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4096120832,
          "offsetEnd": 4096129024,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.1.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4096129024,
          "offsetEnd": 4096137216,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.1.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            4096
          ],
          "elements": 16777216,
          "offsetStart": 4096137216,
          "offsetEnd": 4129691648,
          "bytes": 33554432,
          "expectedBytes": 33554432,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.1.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 4129691648,
          "offsetEnd": 4129695744,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.1.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            4096
          ],
          "elements": 8388608,
          "offsetStart": 4129695744,
          "offsetEnd": 4146472960,
          "bytes": 16777216,
          "expectedBytes": 16777216,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.1.norm.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4146472960,
          "offsetEnd": 4146481152,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.1.norm.weight",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4146481152,
          "offsetEnd": 4146489344,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.2.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4146489344,
          "offsetEnd": 4146497536,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.2.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            4096
          ],
          "elements": 16777216,
          "offsetStart": 4146497536,
          "offsetEnd": 4180051968,
          "bytes": 33554432,
          "expectedBytes": 33554432,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.2.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 4180051968,
          "offsetEnd": 4180056064,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.2.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            4096
          ],
          "elements": 8388608,
          "offsetStart": 4180056064,
          "offsetEnd": 4196833280,
          "bytes": 16777216,
          "expectedBytes": 16777216,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.2.norm.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4196833280,
          "offsetEnd": 4196841472,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.deepstack_merger_list.2.norm.weight",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4196841472,
          "offsetEnd": 4196849664,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.merger.linear_fc1.bias",
          "dtype": "BF16",
          "shape": [
            4096
          ],
          "elements": 4096,
          "offsetStart": 4196849664,
          "offsetEnd": 4196857856,
          "bytes": 8192,
          "expectedBytes": 8192,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.merger.linear_fc1.weight",
          "dtype": "BF16",
          "shape": [
            4096,
            4096
          ],
          "elements": 16777216,
          "offsetStart": 4196857856,
          "offsetEnd": 4230412288,
          "bytes": 33554432,
          "expectedBytes": 33554432,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.merger.linear_fc2.bias",
          "dtype": "BF16",
          "shape": [
            2048
          ],
          "elements": 2048,
          "offsetStart": 4230412288,
          "offsetEnd": 4230416384,
          "bytes": 4096,
          "expectedBytes": 4096,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.merger.linear_fc2.weight",
          "dtype": "BF16",
          "shape": [
            2048,
            4096
          ],
          "elements": 8388608,
          "offsetStart": 4230416384,
          "offsetEnd": 4247193600,
          "bytes": 16777216,
          "expectedBytes": 16777216,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.merger.norm.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4247193600,
          "offsetEnd": 4247195648,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.merger.norm.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4247195648,
          "offsetEnd": 4247197696,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.patch_embed.proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 4247197696,
          "offsetEnd": 4247199744,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.patch_embed.proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            3,
            2,
            16,
            16
          ],
          "elements": 1572864,
          "offsetStart": 4247199744,
          "offsetEnd": 4250345472,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "text_encoder",
          "key": "model.visual.pos_embed.weight",
          "dtype": "BF16",
          "shape": [
            2304,
            1024
          ],
          "elements": 2359296,
          "offsetStart": 4250345472,
          "offsetEnd": 4255064064,
          "bytes": 4718592,
          "expectedBytes": 4718592,
          "valid": true
        }
      ]
    },
    "unet": {
      "file": "unet/diffusion_pytorch_model.safetensors",
      "zipMethod": 8,
      "compressedSize": 618338378,
      "uncompressedSize": 780074688,
      "headerLength": 137904,
      "dataBytes": 779936776,
      "tensorCount": 1075,
      "tensors": [
        {
          "component": "unet",
          "key": "add_embedding.linear_1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 0,
          "offsetEnd": 2048,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "add_embedding.linear_1.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            512
          ],
          "elements": 524288,
          "offsetStart": 2048,
          "offsetEnd": 1050624,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "add_embedding.linear_2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 1050624,
          "offsetEnd": 1052672,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "add_embedding.linear_2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 1052672,
          "offsetEnd": 3149824,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "unet",
          "key": "conv_in.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 3149824,
          "offsetEnd": 3150336,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "conv_in.weight",
          "dtype": "BF16",
          "shape": [
            256,
            4,
            3,
            3
          ],
          "elements": 9216,
          "offsetStart": 3150336,
          "offsetEnd": 3168768,
          "bytes": 18432,
          "expectedBytes": 18432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "conv_norm_out.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 3168768,
          "offsetEnd": 3169280,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "conv_norm_out.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 3169280,
          "offsetEnd": 3169792,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "conv_out.bias",
          "dtype": "BF16",
          "shape": [
            4
          ],
          "elements": 4,
          "offsetStart": 3169792,
          "offsetEnd": 3169800,
          "bytes": 8,
          "expectedBytes": 8,
          "valid": true
        },
        {
          "component": "unet",
          "key": "conv_out.weight",
          "dtype": "BF16",
          "shape": [
            4,
            256,
            3,
            3
          ],
          "elements": 9216,
          "offsetStart": 3169800,
          "offsetEnd": 3188232,
          "bytes": 18432,
          "expectedBytes": 18432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.norm.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 3188232,
          "offsetEnd": 3188744,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.norm.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 3188744,
          "offsetEnd": 3189256,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 3189256,
          "offsetEnd": 3189768,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256
          ],
          "elements": 65536,
          "offsetStart": 3189768,
          "offsetEnd": 3320840,
          "bytes": 131072,
          "expectedBytes": 131072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 3320840,
          "offsetEnd": 3321352,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256
          ],
          "elements": 65536,
          "offsetStart": 3321352,
          "offsetEnd": 3452424,
          "bytes": 131072,
          "expectedBytes": 131072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3452424,
          "offsetEnd": 3452552,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3452552,
          "offsetEnd": 3452680,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 3452680,
          "offsetEnd": 3747592,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 3747592,
          "offsetEnd": 3748104,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256
          ],
          "elements": 65536,
          "offsetStart": 3748104,
          "offsetEnd": 3879176,
          "bytes": 131072,
          "expectedBytes": 131072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256
          ],
          "elements": 65536,
          "offsetStart": 3879176,
          "offsetEnd": 4010248,
          "bytes": 131072,
          "expectedBytes": 131072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 4010248,
          "offsetEnd": 4305160,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            1536
          ],
          "elements": 1536,
          "offsetStart": 4305160,
          "offsetEnd": 4308232,
          "bytes": 3072,
          "expectedBytes": 3072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            1536,
            256
          ],
          "elements": 393216,
          "offsetStart": 4308232,
          "offsetEnd": 5094664,
          "bytes": 786432,
          "expectedBytes": 786432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5094664,
          "offsetEnd": 5095176,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            256,
            768
          ],
          "elements": 196608,
          "offsetStart": 5095176,
          "offsetEnd": 5488392,
          "bytes": 393216,
          "expectedBytes": 393216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5488392,
          "offsetEnd": 5488904,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5488904,
          "offsetEnd": 5489416,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5489416,
          "offsetEnd": 5489928,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5489928,
          "offsetEnd": 5490440,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5490440,
          "offsetEnd": 5490952,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.0.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5490952,
          "offsetEnd": 5491464,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.norm.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5491464,
          "offsetEnd": 5491976,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.norm.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5491976,
          "offsetEnd": 5492488,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5492488,
          "offsetEnd": 5493000,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256
          ],
          "elements": 65536,
          "offsetStart": 5493000,
          "offsetEnd": 5624072,
          "bytes": 131072,
          "expectedBytes": 131072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 5624072,
          "offsetEnd": 5624584,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256
          ],
          "elements": 65536,
          "offsetStart": 5624584,
          "offsetEnd": 5755656,
          "bytes": 131072,
          "expectedBytes": 131072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 5755656,
          "offsetEnd": 5755784,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 5755784,
          "offsetEnd": 5755912,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 5755912,
          "offsetEnd": 6050824,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 6050824,
          "offsetEnd": 6051336,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256
          ],
          "elements": 65536,
          "offsetStart": 6051336,
          "offsetEnd": 6182408,
          "bytes": 131072,
          "expectedBytes": 131072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256
          ],
          "elements": 65536,
          "offsetStart": 6182408,
          "offsetEnd": 6313480,
          "bytes": 131072,
          "expectedBytes": 131072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 6313480,
          "offsetEnd": 6608392,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            1536
          ],
          "elements": 1536,
          "offsetStart": 6608392,
          "offsetEnd": 6611464,
          "bytes": 3072,
          "expectedBytes": 3072,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            1536,
            256
          ],
          "elements": 393216,
          "offsetStart": 6611464,
          "offsetEnd": 7397896,
          "bytes": 786432,
          "expectedBytes": 786432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 7397896,
          "offsetEnd": 7398408,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            256,
            768
          ],
          "elements": 196608,
          "offsetStart": 7398408,
          "offsetEnd": 7791624,
          "bytes": 393216,
          "expectedBytes": 393216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 7791624,
          "offsetEnd": 7792136,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 7792136,
          "offsetEnd": 7792648,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 7792648,
          "offsetEnd": 7793160,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 7793160,
          "offsetEnd": 7793672,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 7793672,
          "offsetEnd": 7794184,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.attentions.1.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 7794184,
          "offsetEnd": 7794696,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.downsamplers.0.conv.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 7794696,
          "offsetEnd": 7795208,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.downsamplers.0.conv.weight",
          "dtype": "BF16",
          "shape": [
            256,
            256,
            3,
            3
          ],
          "elements": 589824,
          "offsetStart": 7795208,
          "offsetEnd": 8974856,
          "bytes": 1179648,
          "expectedBytes": 1179648,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            256,
            1,
            3,
            3
          ],
          "elements": 2304,
          "offsetStart": 8974856,
          "offsetEnd": 8979464,
          "bytes": 4608,
          "expectedBytes": 4608,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            256,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 8979464,
          "offsetEnd": 9241608,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 9241608,
          "offsetEnd": 9250824,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            256,
            512,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 9250824,
          "offsetEnd": 9512968,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 9512968,
          "offsetEnd": 9513480,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 9513480,
          "offsetEnd": 9513992,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 9513992,
          "offsetEnd": 9515016,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 9515016,
          "offsetEnd": 9516040,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 9516040,
          "offsetEnd": 9517064,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.0.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024
          ],
          "elements": 524288,
          "offsetStart": 9517064,
          "offsetEnd": 10565640,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            256,
            1,
            3,
            3
          ],
          "elements": 2304,
          "offsetStart": 10565640,
          "offsetEnd": 10570248,
          "bytes": 4608,
          "expectedBytes": 4608,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            256,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 10570248,
          "offsetEnd": 10832392,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 10832392,
          "offsetEnd": 10841608,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            256,
            512,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 10841608,
          "offsetEnd": 11103752,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 11103752,
          "offsetEnd": 11104264,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 11104264,
          "offsetEnd": 11104776,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 11104776,
          "offsetEnd": 11105800,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 11105800,
          "offsetEnd": 11106824,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 11106824,
          "offsetEnd": 11107848,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.0.resnets.1.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024
          ],
          "elements": 524288,
          "offsetStart": 11107848,
          "offsetEnd": 12156424,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.norm.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 12156424,
          "offsetEnd": 12157448,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.norm.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 12157448,
          "offsetEnd": 12158472,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 12158472,
          "offsetEnd": 12159496,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 12159496,
          "offsetEnd": 12683784,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 12683784,
          "offsetEnd": 12684808,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 12684808,
          "offsetEnd": 13209096,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 13209096,
          "offsetEnd": 13209224,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 13209224,
          "offsetEnd": 13209352,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 13209352,
          "offsetEnd": 13504264,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 13504264,
          "offsetEnd": 13505288,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 13505288,
          "offsetEnd": 14029576,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 14029576,
          "offsetEnd": 14553864,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 14553864,
          "offsetEnd": 14848776,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 14848776,
          "offsetEnd": 14854920,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 14854920,
          "offsetEnd": 18000648,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 18000648,
          "offsetEnd": 18001672,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 18001672,
          "offsetEnd": 19574536,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 19574536,
          "offsetEnd": 19575560,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 19575560,
          "offsetEnd": 19576584,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 19576584,
          "offsetEnd": 19577608,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 19577608,
          "offsetEnd": 19578632,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 19578632,
          "offsetEnd": 19579656,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 19579656,
          "offsetEnd": 19580680,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 19580680,
          "offsetEnd": 19580808,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 19580808,
          "offsetEnd": 19580936,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 19580936,
          "offsetEnd": 19875848,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 19875848,
          "offsetEnd": 19876872,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 19876872,
          "offsetEnd": 20401160,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 20401160,
          "offsetEnd": 20925448,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 20925448,
          "offsetEnd": 21220360,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 21220360,
          "offsetEnd": 21226504,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 21226504,
          "offsetEnd": 24372232,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 24372232,
          "offsetEnd": 24373256,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 24373256,
          "offsetEnd": 25946120,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25946120,
          "offsetEnd": 25947144,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25947144,
          "offsetEnd": 25948168,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25948168,
          "offsetEnd": 25949192,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25949192,
          "offsetEnd": 25950216,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25950216,
          "offsetEnd": 25951240,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.0.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25951240,
          "offsetEnd": 25952264,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.norm.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25952264,
          "offsetEnd": 25953288,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.norm.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25953288,
          "offsetEnd": 25954312,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 25954312,
          "offsetEnd": 25955336,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 25955336,
          "offsetEnd": 26479624,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 26479624,
          "offsetEnd": 26480648,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 26480648,
          "offsetEnd": 27004936,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 27004936,
          "offsetEnd": 27005064,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 27005064,
          "offsetEnd": 27005192,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 27005192,
          "offsetEnd": 27300104,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 27300104,
          "offsetEnd": 27301128,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 27301128,
          "offsetEnd": 27825416,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 27825416,
          "offsetEnd": 28349704,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 28349704,
          "offsetEnd": 28644616,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 28644616,
          "offsetEnd": 28650760,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 28650760,
          "offsetEnd": 31796488,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 31796488,
          "offsetEnd": 31797512,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 31797512,
          "offsetEnd": 33370376,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 33370376,
          "offsetEnd": 33371400,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 33371400,
          "offsetEnd": 33372424,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 33372424,
          "offsetEnd": 33373448,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 33373448,
          "offsetEnd": 33374472,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 33374472,
          "offsetEnd": 33375496,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 33375496,
          "offsetEnd": 33376520,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 33376520,
          "offsetEnd": 33376648,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 33376648,
          "offsetEnd": 33376776,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 33376776,
          "offsetEnd": 33671688,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 33671688,
          "offsetEnd": 33672712,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 33672712,
          "offsetEnd": 34197000,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 34197000,
          "offsetEnd": 34721288,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 34721288,
          "offsetEnd": 35016200,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 35016200,
          "offsetEnd": 35022344,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 35022344,
          "offsetEnd": 38168072,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 38168072,
          "offsetEnd": 38169096,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 38169096,
          "offsetEnd": 39741960,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 39741960,
          "offsetEnd": 39742984,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 39742984,
          "offsetEnd": 39744008,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 39744008,
          "offsetEnd": 39745032,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 39745032,
          "offsetEnd": 39746056,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 39746056,
          "offsetEnd": 39747080,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.attentions.1.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 39747080,
          "offsetEnd": 39748104,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.downsamplers.0.conv.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 39748104,
          "offsetEnd": 39749128,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.downsamplers.0.conv.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512,
            3,
            3
          ],
          "elements": 2359296,
          "offsetStart": 39749128,
          "offsetEnd": 44467720,
          "bytes": 4718592,
          "expectedBytes": 4718592,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            256,
            1,
            3,
            3
          ],
          "elements": 2304,
          "offsetStart": 44467720,
          "offsetEnd": 44472328,
          "bytes": 4608,
          "expectedBytes": 4608,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            256,
            1,
            1
          ],
          "elements": 262144,
          "offsetStart": 44472328,
          "offsetEnd": 44996616,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1,
            3,
            3
          ],
          "elements": 9216,
          "offsetStart": 44996616,
          "offsetEnd": 45015048,
          "bytes": 18432,
          "expectedBytes": 18432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024,
            1,
            1
          ],
          "elements": 524288,
          "offsetStart": 45015048,
          "offsetEnd": 46063624,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 46063624,
          "offsetEnd": 46064648,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            512,
            256,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 46064648,
          "offsetEnd": 46326792,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 46326792,
          "offsetEnd": 46327304,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 46327304,
          "offsetEnd": 46327816,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 46327816,
          "offsetEnd": 46329864,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 46329864,
          "offsetEnd": 46331912,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 46331912,
          "offsetEnd": 46333960,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.0.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 46333960,
          "offsetEnd": 48431112,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 48431112,
          "offsetEnd": 48440328,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            512,
            1,
            1
          ],
          "elements": 524288,
          "offsetStart": 48440328,
          "offsetEnd": 49488904,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1,
            3,
            3
          ],
          "elements": 9216,
          "offsetStart": 49488904,
          "offsetEnd": 49507336,
          "bytes": 18432,
          "expectedBytes": 18432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024,
            1,
            1
          ],
          "elements": 524288,
          "offsetStart": 49507336,
          "offsetEnd": 50555912,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 50555912,
          "offsetEnd": 50556936,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 50556936,
          "offsetEnd": 50557960,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 50557960,
          "offsetEnd": 50560008,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 50560008,
          "offsetEnd": 50562056,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 50562056,
          "offsetEnd": 50564104,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.1.resnets.1.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 50564104,
          "offsetEnd": 52661256,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.norm.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 52661256,
          "offsetEnd": 52663048,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.norm.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 52663048,
          "offsetEnd": 52664840,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 52664840,
          "offsetEnd": 52666632,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 52666632,
          "offsetEnd": 54272264,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 54272264,
          "offsetEnd": 54274056,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 54274056,
          "offsetEnd": 55879688,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 55879688,
          "offsetEnd": 55879816,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 55879816,
          "offsetEnd": 55879944,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 55879944,
          "offsetEnd": 55994632,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 55994632,
          "offsetEnd": 55996424,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 55996424,
          "offsetEnd": 57602056,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 57602056,
          "offsetEnd": 59207688,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 59207688,
          "offsetEnd": 59322376,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 59322376,
          "offsetEnd": 59322504,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 59322504,
          "offsetEnd": 59322632,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 59322632,
          "offsetEnd": 59617544,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 59617544,
          "offsetEnd": 59619336,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 59619336,
          "offsetEnd": 61224968,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 61224968,
          "offsetEnd": 62830600,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 62830600,
          "offsetEnd": 63125512,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 63125512,
          "offsetEnd": 63136264,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 63136264,
          "offsetEnd": 72770056,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 72770056,
          "offsetEnd": 72771848,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 72771848,
          "offsetEnd": 77588744,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 77588744,
          "offsetEnd": 77590536,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 77590536,
          "offsetEnd": 77592328,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 77592328,
          "offsetEnd": 77594120,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 77594120,
          "offsetEnd": 77595912,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 77595912,
          "offsetEnd": 77597704,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 77597704,
          "offsetEnd": 77599496,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 77599496,
          "offsetEnd": 77599624,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 77599624,
          "offsetEnd": 77599752,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 77599752,
          "offsetEnd": 77714440,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 77714440,
          "offsetEnd": 77716232,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 77716232,
          "offsetEnd": 79321864,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 79321864,
          "offsetEnd": 80927496,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 80927496,
          "offsetEnd": 81042184,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 81042184,
          "offsetEnd": 81042312,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 81042312,
          "offsetEnd": 81042440,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 81042440,
          "offsetEnd": 81337352,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 81337352,
          "offsetEnd": 81339144,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 81339144,
          "offsetEnd": 82944776,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 82944776,
          "offsetEnd": 84550408,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 84550408,
          "offsetEnd": 84845320,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 84845320,
          "offsetEnd": 84856072,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 84856072,
          "offsetEnd": 94489864,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 94489864,
          "offsetEnd": 94491656,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 94491656,
          "offsetEnd": 99308552,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 99308552,
          "offsetEnd": 99310344,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 99310344,
          "offsetEnd": 99312136,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 99312136,
          "offsetEnd": 99313928,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 99313928,
          "offsetEnd": 99315720,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 99315720,
          "offsetEnd": 99317512,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 99317512,
          "offsetEnd": 99319304,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 99319304,
          "offsetEnd": 99319432,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 99319432,
          "offsetEnd": 99319560,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 99319560,
          "offsetEnd": 99434248,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 99434248,
          "offsetEnd": 99436040,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 99436040,
          "offsetEnd": 101041672,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 101041672,
          "offsetEnd": 102647304,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 102647304,
          "offsetEnd": 102761992,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 102761992,
          "offsetEnd": 102762120,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 102762120,
          "offsetEnd": 102762248,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 102762248,
          "offsetEnd": 103057160,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 103057160,
          "offsetEnd": 103058952,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 103058952,
          "offsetEnd": 104664584,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 104664584,
          "offsetEnd": 106270216,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 106270216,
          "offsetEnd": 106565128,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 106565128,
          "offsetEnd": 106575880,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 106575880,
          "offsetEnd": 116209672,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 116209672,
          "offsetEnd": 116211464,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 116211464,
          "offsetEnd": 121028360,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 121028360,
          "offsetEnd": 121030152,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 121030152,
          "offsetEnd": 121031944,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 121031944,
          "offsetEnd": 121033736,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 121033736,
          "offsetEnd": 121035528,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 121035528,
          "offsetEnd": 121037320,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.2.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 121037320,
          "offsetEnd": 121039112,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 121039112,
          "offsetEnd": 121039240,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 121039240,
          "offsetEnd": 121039368,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 121039368,
          "offsetEnd": 121154056,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 121154056,
          "offsetEnd": 121155848,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 121155848,
          "offsetEnd": 122761480,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 122761480,
          "offsetEnd": 124367112,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 124367112,
          "offsetEnd": 124481800,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 124481800,
          "offsetEnd": 124481928,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 124481928,
          "offsetEnd": 124482056,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 124482056,
          "offsetEnd": 124776968,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 124776968,
          "offsetEnd": 124778760,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 124778760,
          "offsetEnd": 126384392,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 126384392,
          "offsetEnd": 127990024,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 127990024,
          "offsetEnd": 128284936,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 128284936,
          "offsetEnd": 128295688,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 128295688,
          "offsetEnd": 137929480,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 137929480,
          "offsetEnd": 137931272,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 137931272,
          "offsetEnd": 142748168,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142748168,
          "offsetEnd": 142749960,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142749960,
          "offsetEnd": 142751752,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142751752,
          "offsetEnd": 142753544,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142753544,
          "offsetEnd": 142755336,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142755336,
          "offsetEnd": 142757128,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.0.transformer_blocks.3.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142757128,
          "offsetEnd": 142758920,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.norm.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142758920,
          "offsetEnd": 142760712,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.norm.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142760712,
          "offsetEnd": 142762504,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 142762504,
          "offsetEnd": 142764296,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 142764296,
          "offsetEnd": 144369928,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 144369928,
          "offsetEnd": 144371720,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 144371720,
          "offsetEnd": 145977352,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 145977352,
          "offsetEnd": 145977480,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 145977480,
          "offsetEnd": 145977608,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 145977608,
          "offsetEnd": 146092296,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 146092296,
          "offsetEnd": 146094088,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 146094088,
          "offsetEnd": 147699720,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 147699720,
          "offsetEnd": 149305352,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 149305352,
          "offsetEnd": 149420040,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 149420040,
          "offsetEnd": 149420168,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 149420168,
          "offsetEnd": 149420296,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 149420296,
          "offsetEnd": 149715208,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 149715208,
          "offsetEnd": 149717000,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 149717000,
          "offsetEnd": 151322632,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 151322632,
          "offsetEnd": 152928264,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 152928264,
          "offsetEnd": 153223176,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 153223176,
          "offsetEnd": 153233928,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 153233928,
          "offsetEnd": 162867720,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 162867720,
          "offsetEnd": 162869512,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 162869512,
          "offsetEnd": 167686408,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 167686408,
          "offsetEnd": 167688200,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 167688200,
          "offsetEnd": 167689992,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 167689992,
          "offsetEnd": 167691784,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 167691784,
          "offsetEnd": 167693576,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 167693576,
          "offsetEnd": 167695368,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 167695368,
          "offsetEnd": 167697160,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 167697160,
          "offsetEnd": 167697288,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 167697288,
          "offsetEnd": 167697416,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 167697416,
          "offsetEnd": 167812104,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 167812104,
          "offsetEnd": 167813896,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 167813896,
          "offsetEnd": 169419528,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 169419528,
          "offsetEnd": 171025160,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 171025160,
          "offsetEnd": 171139848,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 171139848,
          "offsetEnd": 171139976,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 171139976,
          "offsetEnd": 171140104,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 171140104,
          "offsetEnd": 171435016,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 171435016,
          "offsetEnd": 171436808,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 171436808,
          "offsetEnd": 173042440,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 173042440,
          "offsetEnd": 174648072,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 174648072,
          "offsetEnd": 174942984,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 174942984,
          "offsetEnd": 174953736,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 174953736,
          "offsetEnd": 184587528,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 184587528,
          "offsetEnd": 184589320,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 184589320,
          "offsetEnd": 189406216,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 189406216,
          "offsetEnd": 189408008,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 189408008,
          "offsetEnd": 189409800,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 189409800,
          "offsetEnd": 189411592,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 189411592,
          "offsetEnd": 189413384,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 189413384,
          "offsetEnd": 189415176,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 189415176,
          "offsetEnd": 189416968,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 189416968,
          "offsetEnd": 189417096,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 189417096,
          "offsetEnd": 189417224,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 189417224,
          "offsetEnd": 189531912,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 189531912,
          "offsetEnd": 189533704,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 189533704,
          "offsetEnd": 191139336,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 191139336,
          "offsetEnd": 192744968,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 192744968,
          "offsetEnd": 192859656,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 192859656,
          "offsetEnd": 192859784,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 192859784,
          "offsetEnd": 192859912,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 192859912,
          "offsetEnd": 193154824,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 193154824,
          "offsetEnd": 193156616,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 193156616,
          "offsetEnd": 194762248,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 194762248,
          "offsetEnd": 196367880,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 196367880,
          "offsetEnd": 196662792,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 196662792,
          "offsetEnd": 196673544,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 196673544,
          "offsetEnd": 206307336,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 206307336,
          "offsetEnd": 206309128,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 206309128,
          "offsetEnd": 211126024,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 211126024,
          "offsetEnd": 211127816,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 211127816,
          "offsetEnd": 211129608,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 211129608,
          "offsetEnd": 211131400,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 211131400,
          "offsetEnd": 211133192,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 211133192,
          "offsetEnd": 211134984,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.2.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 211134984,
          "offsetEnd": 211136776,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 211136776,
          "offsetEnd": 211136904,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 211136904,
          "offsetEnd": 211137032,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 211137032,
          "offsetEnd": 211251720,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 211251720,
          "offsetEnd": 211253512,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 211253512,
          "offsetEnd": 212859144,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 212859144,
          "offsetEnd": 214464776,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 214464776,
          "offsetEnd": 214579464,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 214579464,
          "offsetEnd": 214579592,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 214579592,
          "offsetEnd": 214579720,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 214579720,
          "offsetEnd": 214874632,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 214874632,
          "offsetEnd": 214876424,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 214876424,
          "offsetEnd": 216482056,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 216482056,
          "offsetEnd": 218087688,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 218087688,
          "offsetEnd": 218382600,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 218382600,
          "offsetEnd": 218393352,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 218393352,
          "offsetEnd": 228027144,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 228027144,
          "offsetEnd": 228028936,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 228028936,
          "offsetEnd": 232845832,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 232845832,
          "offsetEnd": 232847624,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 232847624,
          "offsetEnd": 232849416,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 232849416,
          "offsetEnd": 232851208,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 232851208,
          "offsetEnd": 232853000,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 232853000,
          "offsetEnd": 232854792,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.attentions.1.transformer_blocks.3.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 232854792,
          "offsetEnd": 232856584,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 232856584,
          "offsetEnd": 232865800,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            512,
            1,
            1
          ],
          "elements": 917504,
          "offsetStart": 232865800,
          "offsetEnd": 234700808,
          "bytes": 1835008,
          "expectedBytes": 1835008,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 234700808,
          "offsetEnd": 234733064,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 234733064,
          "offsetEnd": 237944328,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 237944328,
          "offsetEnd": 237946120,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            896,
            512,
            1,
            1
          ],
          "elements": 458752,
          "offsetStart": 237946120,
          "offsetEnd": 238863624,
          "bytes": 917504,
          "expectedBytes": 917504,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 238863624,
          "offsetEnd": 238864648,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 238864648,
          "offsetEnd": 238865672,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 238865672,
          "offsetEnd": 238869256,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 238869256,
          "offsetEnd": 238872840,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 238872840,
          "offsetEnd": 238876424,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.0.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1024
          ],
          "elements": 1835008,
          "offsetStart": 238876424,
          "offsetEnd": 242546440,
          "bytes": 3670016,
          "expectedBytes": 3670016,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1,
            3,
            3
          ],
          "elements": 8064,
          "offsetStart": 242546440,
          "offsetEnd": 242562568,
          "bytes": 16128,
          "expectedBytes": 16128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            896,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 242562568,
          "offsetEnd": 245773832,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 245773832,
          "offsetEnd": 245806088,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 245806088,
          "offsetEnd": 249017352,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 249017352,
          "offsetEnd": 249019144,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 249019144,
          "offsetEnd": 249020936,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 249020936,
          "offsetEnd": 249024520,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 249024520,
          "offsetEnd": 249028104,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 249028104,
          "offsetEnd": 249031688,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "down_blocks.2.resnets.1.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1024
          ],
          "elements": 1835008,
          "offsetStart": 249031688,
          "offsetEnd": 252701704,
          "bytes": 3670016,
          "expectedBytes": 3670016,
          "valid": true
        },
        {
          "component": "unet",
          "key": "encoder_hid_proj.0.bias",
          "dtype": "BF16",
          "shape": [
            2304
          ],
          "elements": 2304,
          "offsetStart": 252701704,
          "offsetEnd": 252706312,
          "bytes": 4608,
          "expectedBytes": 4608,
          "valid": true
        },
        {
          "component": "unet",
          "key": "encoder_hid_proj.0.weight",
          "dtype": "BF16",
          "shape": [
            2304,
            2048
          ],
          "elements": 4718592,
          "offsetStart": 252706312,
          "offsetEnd": 262143496,
          "bytes": 9437184,
          "expectedBytes": 9437184,
          "valid": true
        },
        {
          "component": "unet",
          "key": "encoder_hid_proj.1.weight",
          "dtype": "BF16",
          "shape": [
            2304
          ],
          "elements": 2304,
          "offsetStart": 262143496,
          "offsetEnd": 262148104,
          "bytes": 4608,
          "expectedBytes": 4608,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.norm.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 262148104,
          "offsetEnd": 262149896,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.norm.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 262149896,
          "offsetEnd": 262151688,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 262151688,
          "offsetEnd": 262153480,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 262153480,
          "offsetEnd": 263759112,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 263759112,
          "offsetEnd": 263760904,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 263760904,
          "offsetEnd": 265366536,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 265366536,
          "offsetEnd": 265366664,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 265366664,
          "offsetEnd": 265366792,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 265366792,
          "offsetEnd": 265481480,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 265481480,
          "offsetEnd": 265483272,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 265483272,
          "offsetEnd": 267088904,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 267088904,
          "offsetEnd": 268694536,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 268694536,
          "offsetEnd": 268809224,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 268809224,
          "offsetEnd": 268809352,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 268809352,
          "offsetEnd": 268809480,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 268809480,
          "offsetEnd": 269104392,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 269104392,
          "offsetEnd": 269106184,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 269106184,
          "offsetEnd": 270711816,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 270711816,
          "offsetEnd": 272317448,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 272317448,
          "offsetEnd": 272612360,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 272612360,
          "offsetEnd": 272623112,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 272623112,
          "offsetEnd": 282256904,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 282256904,
          "offsetEnd": 282258696,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 282258696,
          "offsetEnd": 287075592,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 287075592,
          "offsetEnd": 287077384,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 287077384,
          "offsetEnd": 287079176,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 287079176,
          "offsetEnd": 287080968,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 287080968,
          "offsetEnd": 287082760,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 287082760,
          "offsetEnd": 287084552,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 287084552,
          "offsetEnd": 287086344,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 287086344,
          "offsetEnd": 287086472,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 287086472,
          "offsetEnd": 287086600,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 287086600,
          "offsetEnd": 287201288,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 287201288,
          "offsetEnd": 287203080,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 287203080,
          "offsetEnd": 288808712,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 288808712,
          "offsetEnd": 290414344,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 290414344,
          "offsetEnd": 290529032,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 290529032,
          "offsetEnd": 290529160,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 290529160,
          "offsetEnd": 290529288,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 290529288,
          "offsetEnd": 290824200,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 290824200,
          "offsetEnd": 290825992,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 290825992,
          "offsetEnd": 292431624,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 292431624,
          "offsetEnd": 294037256,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 294037256,
          "offsetEnd": 294332168,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 294332168,
          "offsetEnd": 294342920,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 294342920,
          "offsetEnd": 303976712,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 303976712,
          "offsetEnd": 303978504,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 303978504,
          "offsetEnd": 308795400,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 308795400,
          "offsetEnd": 308797192,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 308797192,
          "offsetEnd": 308798984,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 308798984,
          "offsetEnd": 308800776,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 308800776,
          "offsetEnd": 308802568,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 308802568,
          "offsetEnd": 308804360,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 308804360,
          "offsetEnd": 308806152,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 308806152,
          "offsetEnd": 308806280,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 308806280,
          "offsetEnd": 308806408,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 308806408,
          "offsetEnd": 308921096,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 308921096,
          "offsetEnd": 308922888,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 308922888,
          "offsetEnd": 310528520,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 310528520,
          "offsetEnd": 312134152,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 312134152,
          "offsetEnd": 312248840,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 312248840,
          "offsetEnd": 312248968,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 312248968,
          "offsetEnd": 312249096,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 312249096,
          "offsetEnd": 312544008,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 312544008,
          "offsetEnd": 312545800,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 312545800,
          "offsetEnd": 314151432,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 314151432,
          "offsetEnd": 315757064,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 315757064,
          "offsetEnd": 316051976,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 316051976,
          "offsetEnd": 316062728,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 316062728,
          "offsetEnd": 325696520,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 325696520,
          "offsetEnd": 325698312,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 325698312,
          "offsetEnd": 330515208,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 330515208,
          "offsetEnd": 330517000,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 330517000,
          "offsetEnd": 330518792,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 330518792,
          "offsetEnd": 330520584,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 330520584,
          "offsetEnd": 330522376,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 330522376,
          "offsetEnd": 330524168,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.2.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 330524168,
          "offsetEnd": 330525960,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 330525960,
          "offsetEnd": 330526088,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 330526088,
          "offsetEnd": 330526216,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 330526216,
          "offsetEnd": 330640904,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 330640904,
          "offsetEnd": 330642696,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 330642696,
          "offsetEnd": 332248328,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 332248328,
          "offsetEnd": 333853960,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 333853960,
          "offsetEnd": 333968648,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 333968648,
          "offsetEnd": 333968776,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 333968776,
          "offsetEnd": 333968904,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 333968904,
          "offsetEnd": 334263816,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 334263816,
          "offsetEnd": 334265608,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 334265608,
          "offsetEnd": 335871240,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 335871240,
          "offsetEnd": 337476872,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 337476872,
          "offsetEnd": 337771784,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 337771784,
          "offsetEnd": 337782536,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 337782536,
          "offsetEnd": 347416328,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 347416328,
          "offsetEnd": 347418120,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 347418120,
          "offsetEnd": 352235016,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 352235016,
          "offsetEnd": 352236808,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 352236808,
          "offsetEnd": 352238600,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 352238600,
          "offsetEnd": 352240392,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 352240392,
          "offsetEnd": 352242184,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 352242184,
          "offsetEnd": 352243976,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.attentions.0.transformer_blocks.3.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 352243976,
          "offsetEnd": 352245768,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1,
            3,
            3
          ],
          "elements": 8064,
          "offsetStart": 352245768,
          "offsetEnd": 352261896,
          "bytes": 16128,
          "expectedBytes": 16128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            896,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 352261896,
          "offsetEnd": 355473160,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 355473160,
          "offsetEnd": 355505416,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 355505416,
          "offsetEnd": 358716680,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 358716680,
          "offsetEnd": 358718472,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 358718472,
          "offsetEnd": 358720264,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 358720264,
          "offsetEnd": 358723848,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 358723848,
          "offsetEnd": 358727432,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 358727432,
          "offsetEnd": 358731016,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.0.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1024
          ],
          "elements": 1835008,
          "offsetStart": 358731016,
          "offsetEnd": 362401032,
          "bytes": 3670016,
          "expectedBytes": 3670016,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1,
            3,
            3
          ],
          "elements": 8064,
          "offsetStart": 362401032,
          "offsetEnd": 362417160,
          "bytes": 16128,
          "expectedBytes": 16128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            896,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 362417160,
          "offsetEnd": 365628424,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 365628424,
          "offsetEnd": 365660680,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 365660680,
          "offsetEnd": 368871944,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 368871944,
          "offsetEnd": 368873736,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 368873736,
          "offsetEnd": 368875528,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 368875528,
          "offsetEnd": 368879112,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 368879112,
          "offsetEnd": 368882696,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 368882696,
          "offsetEnd": 368886280,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "mid_block.resnets.1.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1024
          ],
          "elements": 1835008,
          "offsetStart": 368886280,
          "offsetEnd": 372556296,
          "bytes": 3670016,
          "expectedBytes": 3670016,
          "valid": true
        },
        {
          "component": "unet",
          "key": "time_embedding.linear_1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 372556296,
          "offsetEnd": 372558344,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "time_embedding.linear_1.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            256
          ],
          "elements": 262144,
          "offsetStart": 372558344,
          "offsetEnd": 373082632,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "time_embedding.linear_2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 373082632,
          "offsetEnd": 373084680,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "time_embedding.linear_2.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 373084680,
          "offsetEnd": 375181832,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.norm.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 375181832,
          "offsetEnd": 375183624,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.norm.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 375183624,
          "offsetEnd": 375185416,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 375185416,
          "offsetEnd": 375187208,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 375187208,
          "offsetEnd": 376792840,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 376792840,
          "offsetEnd": 376794632,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 376794632,
          "offsetEnd": 378400264,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 378400264,
          "offsetEnd": 378400392,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 378400392,
          "offsetEnd": 378400520,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 378400520,
          "offsetEnd": 378515208,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 378515208,
          "offsetEnd": 378517000,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 378517000,
          "offsetEnd": 380122632,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 380122632,
          "offsetEnd": 381728264,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 381728264,
          "offsetEnd": 381842952,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 381842952,
          "offsetEnd": 381843080,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 381843080,
          "offsetEnd": 381843208,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 381843208,
          "offsetEnd": 382138120,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 382138120,
          "offsetEnd": 382139912,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 382139912,
          "offsetEnd": 383745544,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 383745544,
          "offsetEnd": 385351176,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 385351176,
          "offsetEnd": 385646088,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 385646088,
          "offsetEnd": 385656840,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 385656840,
          "offsetEnd": 395290632,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 395290632,
          "offsetEnd": 395292424,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 395292424,
          "offsetEnd": 400109320,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 400109320,
          "offsetEnd": 400111112,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 400111112,
          "offsetEnd": 400112904,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 400112904,
          "offsetEnd": 400114696,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 400114696,
          "offsetEnd": 400116488,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 400116488,
          "offsetEnd": 400118280,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 400118280,
          "offsetEnd": 400120072,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 400120072,
          "offsetEnd": 400120200,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 400120200,
          "offsetEnd": 400120328,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 400120328,
          "offsetEnd": 400235016,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 400235016,
          "offsetEnd": 400236808,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 400236808,
          "offsetEnd": 401842440,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 401842440,
          "offsetEnd": 403448072,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 403448072,
          "offsetEnd": 403562760,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 403562760,
          "offsetEnd": 403562888,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 403562888,
          "offsetEnd": 403563016,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 403563016,
          "offsetEnd": 403857928,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 403857928,
          "offsetEnd": 403859720,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 403859720,
          "offsetEnd": 405465352,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 405465352,
          "offsetEnd": 407070984,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 407070984,
          "offsetEnd": 407365896,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 407365896,
          "offsetEnd": 407376648,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 407376648,
          "offsetEnd": 417010440,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 417010440,
          "offsetEnd": 417012232,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 417012232,
          "offsetEnd": 421829128,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 421829128,
          "offsetEnd": 421830920,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 421830920,
          "offsetEnd": 421832712,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 421832712,
          "offsetEnd": 421834504,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 421834504,
          "offsetEnd": 421836296,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 421836296,
          "offsetEnd": 421838088,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 421838088,
          "offsetEnd": 421839880,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 421839880,
          "offsetEnd": 421840008,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 421840008,
          "offsetEnd": 421840136,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 421840136,
          "offsetEnd": 421954824,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 421954824,
          "offsetEnd": 421956616,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 421956616,
          "offsetEnd": 423562248,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 423562248,
          "offsetEnd": 425167880,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 425167880,
          "offsetEnd": 425282568,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 425282568,
          "offsetEnd": 425282696,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 425282696,
          "offsetEnd": 425282824,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 425282824,
          "offsetEnd": 425577736,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 425577736,
          "offsetEnd": 425579528,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 425579528,
          "offsetEnd": 427185160,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 427185160,
          "offsetEnd": 428790792,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 428790792,
          "offsetEnd": 429085704,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 429085704,
          "offsetEnd": 429096456,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 429096456,
          "offsetEnd": 438730248,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 438730248,
          "offsetEnd": 438732040,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 438732040,
          "offsetEnd": 443548936,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 443548936,
          "offsetEnd": 443550728,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 443550728,
          "offsetEnd": 443552520,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 443552520,
          "offsetEnd": 443554312,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 443554312,
          "offsetEnd": 443556104,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 443556104,
          "offsetEnd": 443557896,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.2.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 443557896,
          "offsetEnd": 443559688,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 443559688,
          "offsetEnd": 443559816,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 443559816,
          "offsetEnd": 443559944,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 443559944,
          "offsetEnd": 443674632,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 443674632,
          "offsetEnd": 443676424,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 443676424,
          "offsetEnd": 445282056,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 445282056,
          "offsetEnd": 446887688,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 446887688,
          "offsetEnd": 447002376,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 447002376,
          "offsetEnd": 447002504,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 447002504,
          "offsetEnd": 447002632,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 447002632,
          "offsetEnd": 447297544,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 447297544,
          "offsetEnd": 447299336,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 447299336,
          "offsetEnd": 448904968,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 448904968,
          "offsetEnd": 450510600,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 450510600,
          "offsetEnd": 450805512,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 450805512,
          "offsetEnd": 450816264,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 450816264,
          "offsetEnd": 460450056,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 460450056,
          "offsetEnd": 460451848,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 460451848,
          "offsetEnd": 465268744,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465268744,
          "offsetEnd": 465270536,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465270536,
          "offsetEnd": 465272328,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465272328,
          "offsetEnd": 465274120,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465274120,
          "offsetEnd": 465275912,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465275912,
          "offsetEnd": 465277704,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.0.transformer_blocks.3.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465277704,
          "offsetEnd": 465279496,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.norm.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465279496,
          "offsetEnd": 465281288,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.norm.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465281288,
          "offsetEnd": 465283080,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 465283080,
          "offsetEnd": 465284872,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 465284872,
          "offsetEnd": 466890504,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 466890504,
          "offsetEnd": 466892296,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 466892296,
          "offsetEnd": 468497928,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 468497928,
          "offsetEnd": 468498056,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 468498056,
          "offsetEnd": 468498184,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 468498184,
          "offsetEnd": 468612872,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 468612872,
          "offsetEnd": 468614664,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 468614664,
          "offsetEnd": 470220296,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 470220296,
          "offsetEnd": 471825928,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 471825928,
          "offsetEnd": 471940616,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 471940616,
          "offsetEnd": 471940744,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 471940744,
          "offsetEnd": 471940872,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 471940872,
          "offsetEnd": 472235784,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 472235784,
          "offsetEnd": 472237576,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 472237576,
          "offsetEnd": 473843208,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 473843208,
          "offsetEnd": 475448840,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 475448840,
          "offsetEnd": 475743752,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 475743752,
          "offsetEnd": 475754504,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 475754504,
          "offsetEnd": 485388296,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 485388296,
          "offsetEnd": 485390088,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 485390088,
          "offsetEnd": 490206984,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 490206984,
          "offsetEnd": 490208776,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 490208776,
          "offsetEnd": 490210568,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 490210568,
          "offsetEnd": 490212360,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 490212360,
          "offsetEnd": 490214152,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 490214152,
          "offsetEnd": 490215944,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 490215944,
          "offsetEnd": 490217736,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 490217736,
          "offsetEnd": 490217864,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 490217864,
          "offsetEnd": 490217992,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 490217992,
          "offsetEnd": 490332680,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 490332680,
          "offsetEnd": 490334472,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 490334472,
          "offsetEnd": 491940104,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 491940104,
          "offsetEnd": 493545736,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 493545736,
          "offsetEnd": 493660424,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 493660424,
          "offsetEnd": 493660552,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 493660552,
          "offsetEnd": 493660680,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 493660680,
          "offsetEnd": 493955592,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 493955592,
          "offsetEnd": 493957384,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 493957384,
          "offsetEnd": 495563016,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 495563016,
          "offsetEnd": 497168648,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 497168648,
          "offsetEnd": 497463560,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 497463560,
          "offsetEnd": 497474312,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 497474312,
          "offsetEnd": 507108104,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 507108104,
          "offsetEnd": 507109896,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 507109896,
          "offsetEnd": 511926792,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 511926792,
          "offsetEnd": 511928584,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 511928584,
          "offsetEnd": 511930376,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 511930376,
          "offsetEnd": 511932168,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 511932168,
          "offsetEnd": 511933960,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 511933960,
          "offsetEnd": 511935752,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 511935752,
          "offsetEnd": 511937544,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 511937544,
          "offsetEnd": 511937672,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 511937672,
          "offsetEnd": 511937800,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 511937800,
          "offsetEnd": 512052488,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 512052488,
          "offsetEnd": 512054280,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 512054280,
          "offsetEnd": 513659912,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 513659912,
          "offsetEnd": 515265544,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 515265544,
          "offsetEnd": 515380232,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 515380232,
          "offsetEnd": 515380360,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 515380360,
          "offsetEnd": 515380488,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 515380488,
          "offsetEnd": 515675400,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 515675400,
          "offsetEnd": 515677192,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 515677192,
          "offsetEnd": 517282824,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 517282824,
          "offsetEnd": 518888456,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 518888456,
          "offsetEnd": 519183368,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 519183368,
          "offsetEnd": 519194120,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 519194120,
          "offsetEnd": 528827912,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 528827912,
          "offsetEnd": 528829704,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 528829704,
          "offsetEnd": 533646600,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 533646600,
          "offsetEnd": 533648392,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 533648392,
          "offsetEnd": 533650184,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 533650184,
          "offsetEnd": 533651976,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 533651976,
          "offsetEnd": 533653768,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 533653768,
          "offsetEnd": 533655560,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.2.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 533655560,
          "offsetEnd": 533657352,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 533657352,
          "offsetEnd": 533657480,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 533657480,
          "offsetEnd": 533657608,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 533657608,
          "offsetEnd": 533772296,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 533772296,
          "offsetEnd": 533774088,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 533774088,
          "offsetEnd": 535379720,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 535379720,
          "offsetEnd": 536985352,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 536985352,
          "offsetEnd": 537100040,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 537100040,
          "offsetEnd": 537100168,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 537100168,
          "offsetEnd": 537100296,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 537100296,
          "offsetEnd": 537395208,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 537395208,
          "offsetEnd": 537397000,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 537397000,
          "offsetEnd": 539002632,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 539002632,
          "offsetEnd": 540608264,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 540608264,
          "offsetEnd": 540903176,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 540903176,
          "offsetEnd": 540913928,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 540913928,
          "offsetEnd": 550547720,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 550547720,
          "offsetEnd": 550549512,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 550549512,
          "offsetEnd": 555366408,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555366408,
          "offsetEnd": 555368200,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555368200,
          "offsetEnd": 555369992,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555369992,
          "offsetEnd": 555371784,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555371784,
          "offsetEnd": 555373576,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555373576,
          "offsetEnd": 555375368,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.1.transformer_blocks.3.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555375368,
          "offsetEnd": 555377160,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.norm.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555377160,
          "offsetEnd": 555378952,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.norm.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555378952,
          "offsetEnd": 555380744,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 555380744,
          "offsetEnd": 555382536,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 555382536,
          "offsetEnd": 556988168,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 556988168,
          "offsetEnd": 556989960,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 556989960,
          "offsetEnd": 558595592,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 558595592,
          "offsetEnd": 558595720,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 558595720,
          "offsetEnd": 558595848,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 558595848,
          "offsetEnd": 558710536,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 558710536,
          "offsetEnd": 558712328,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 558712328,
          "offsetEnd": 560317960,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 560317960,
          "offsetEnd": 561923592,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 561923592,
          "offsetEnd": 562038280,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 562038280,
          "offsetEnd": 562038408,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 562038408,
          "offsetEnd": 562038536,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 562038536,
          "offsetEnd": 562333448,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 562333448,
          "offsetEnd": 562335240,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 562335240,
          "offsetEnd": 563940872,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 563940872,
          "offsetEnd": 565546504,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 565546504,
          "offsetEnd": 565841416,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 565841416,
          "offsetEnd": 565852168,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 565852168,
          "offsetEnd": 575485960,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 575485960,
          "offsetEnd": 575487752,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 575487752,
          "offsetEnd": 580304648,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 580304648,
          "offsetEnd": 580306440,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 580306440,
          "offsetEnd": 580308232,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 580308232,
          "offsetEnd": 580310024,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 580310024,
          "offsetEnd": 580311816,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 580311816,
          "offsetEnd": 580313608,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 580313608,
          "offsetEnd": 580315400,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 580315400,
          "offsetEnd": 580315528,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 580315528,
          "offsetEnd": 580315656,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 580315656,
          "offsetEnd": 580430344,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 580430344,
          "offsetEnd": 580432136,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 580432136,
          "offsetEnd": 582037768,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 582037768,
          "offsetEnd": 583643400,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 583643400,
          "offsetEnd": 583758088,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 583758088,
          "offsetEnd": 583758216,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 583758216,
          "offsetEnd": 583758344,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 583758344,
          "offsetEnd": 584053256,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 584053256,
          "offsetEnd": 584055048,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 584055048,
          "offsetEnd": 585660680,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 585660680,
          "offsetEnd": 587266312,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 587266312,
          "offsetEnd": 587561224,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 587561224,
          "offsetEnd": 587571976,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 587571976,
          "offsetEnd": 597205768,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 597205768,
          "offsetEnd": 597207560,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 597207560,
          "offsetEnd": 602024456,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 602024456,
          "offsetEnd": 602026248,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 602026248,
          "offsetEnd": 602028040,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 602028040,
          "offsetEnd": 602029832,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 602029832,
          "offsetEnd": 602031624,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 602031624,
          "offsetEnd": 602033416,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 602033416,
          "offsetEnd": 602035208,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 602035208,
          "offsetEnd": 602035336,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 602035336,
          "offsetEnd": 602035464,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 602035464,
          "offsetEnd": 602150152,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 602150152,
          "offsetEnd": 602151944,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 602151944,
          "offsetEnd": 603757576,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 603757576,
          "offsetEnd": 605363208,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 605363208,
          "offsetEnd": 605477896,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 605477896,
          "offsetEnd": 605478024,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 605478024,
          "offsetEnd": 605478152,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 605478152,
          "offsetEnd": 605773064,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 605773064,
          "offsetEnd": 605774856,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 605774856,
          "offsetEnd": 607380488,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 607380488,
          "offsetEnd": 608986120,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 608986120,
          "offsetEnd": 609281032,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 609281032,
          "offsetEnd": 609291784,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 609291784,
          "offsetEnd": 618925576,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 618925576,
          "offsetEnd": 618927368,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 618927368,
          "offsetEnd": 623744264,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 623744264,
          "offsetEnd": 623746056,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 623746056,
          "offsetEnd": 623747848,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 623747848,
          "offsetEnd": 623749640,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 623749640,
          "offsetEnd": 623751432,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 623751432,
          "offsetEnd": 623753224,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.2.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 623753224,
          "offsetEnd": 623755016,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn1.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 623755016,
          "offsetEnd": 623755144,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn1.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 623755144,
          "offsetEnd": 623755272,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn1.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 623755272,
          "offsetEnd": 623869960,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn1.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 623869960,
          "offsetEnd": 623871752,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn1.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 623871752,
          "offsetEnd": 625477384,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn1.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 625477384,
          "offsetEnd": 627083016,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn1.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            896
          ],
          "elements": 57344,
          "offsetStart": 627083016,
          "offsetEnd": 627197704,
          "bytes": 114688,
          "expectedBytes": 114688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 627197704,
          "offsetEnd": 627197832,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 627197832,
          "offsetEnd": 627197960,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 627197960,
          "offsetEnd": 627492872,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 627492872,
          "offsetEnd": 627494664,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 627494664,
          "offsetEnd": 629100296,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896
          ],
          "elements": 802816,
          "offsetStart": 629100296,
          "offsetEnd": 630705928,
          "bytes": 1605632,
          "expectedBytes": 1605632,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 630705928,
          "offsetEnd": 631000840,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            5376
          ],
          "elements": 5376,
          "offsetStart": 631000840,
          "offsetEnd": 631011592,
          "bytes": 10752,
          "expectedBytes": 10752,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            5376,
            896
          ],
          "elements": 4816896,
          "offsetStart": 631011592,
          "offsetEnd": 640645384,
          "bytes": 9633792,
          "expectedBytes": 9633792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 640645384,
          "offsetEnd": 640647176,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            896,
            2688
          ],
          "elements": 2408448,
          "offsetStart": 640647176,
          "offsetEnd": 645464072,
          "bytes": 4816896,
          "expectedBytes": 4816896,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.norm1.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 645464072,
          "offsetEnd": 645465864,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.norm1.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 645465864,
          "offsetEnd": 645467656,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.norm2.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 645467656,
          "offsetEnd": 645469448,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.norm2.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 645469448,
          "offsetEnd": 645471240,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.norm3.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 645471240,
          "offsetEnd": 645473032,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.attentions.2.transformer_blocks.3.norm3.weight",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 645473032,
          "offsetEnd": 645474824,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 645474824,
          "offsetEnd": 645507080,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1792,
            1,
            1
          ],
          "elements": 3211264,
          "offsetStart": 645507080,
          "offsetEnd": 651929608,
          "bytes": 6422528,
          "expectedBytes": 6422528,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 651929608,
          "offsetEnd": 651961864,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 651961864,
          "offsetEnd": 655173128,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 655173128,
          "offsetEnd": 655174920,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 655174920,
          "offsetEnd": 658386184,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 658386184,
          "offsetEnd": 658389768,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 658389768,
          "offsetEnd": 658393352,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 658393352,
          "offsetEnd": 658396936,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 658396936,
          "offsetEnd": 658400520,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 658400520,
          "offsetEnd": 658404104,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.0.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1024
          ],
          "elements": 1835008,
          "offsetStart": 658404104,
          "offsetEnd": 662074120,
          "bytes": 3670016,
          "expectedBytes": 3670016,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 662074120,
          "offsetEnd": 662106376,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1792,
            1,
            1
          ],
          "elements": 3211264,
          "offsetStart": 662106376,
          "offsetEnd": 668528904,
          "bytes": 6422528,
          "expectedBytes": 6422528,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 668528904,
          "offsetEnd": 668561160,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 668561160,
          "offsetEnd": 671772424,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 671772424,
          "offsetEnd": 671774216,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 671774216,
          "offsetEnd": 674985480,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 674985480,
          "offsetEnd": 674989064,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 674989064,
          "offsetEnd": 674992648,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 674992648,
          "offsetEnd": 674996232,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 674996232,
          "offsetEnd": 674999816,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 674999816,
          "offsetEnd": 675003400,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.1.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1024
          ],
          "elements": 1835008,
          "offsetStart": 675003400,
          "offsetEnd": 678673416,
          "bytes": 3670016,
          "expectedBytes": 3670016,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1408,
            1,
            3,
            3
          ],
          "elements": 12672,
          "offsetStart": 678673416,
          "offsetEnd": 678698760,
          "bytes": 25344,
          "expectedBytes": 25344,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1408,
            1,
            1
          ],
          "elements": 2523136,
          "offsetStart": 678698760,
          "offsetEnd": 683745032,
          "bytes": 5046272,
          "expectedBytes": 5046272,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1,
            3,
            3
          ],
          "elements": 16128,
          "offsetStart": 683745032,
          "offsetEnd": 683777288,
          "bytes": 32256,
          "expectedBytes": 32256,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1792,
            1,
            1
          ],
          "elements": 1605632,
          "offsetStart": 683777288,
          "offsetEnd": 686988552,
          "bytes": 3211264,
          "expectedBytes": 3211264,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 686988552,
          "offsetEnd": 686990344,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            896,
            1408,
            1,
            1
          ],
          "elements": 1261568,
          "offsetStart": 686990344,
          "offsetEnd": 689513480,
          "bytes": 2523136,
          "expectedBytes": 2523136,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1408
          ],
          "elements": 1408,
          "offsetStart": 689513480,
          "offsetEnd": 689516296,
          "bytes": 2816,
          "expectedBytes": 2816,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1408
          ],
          "elements": 1408,
          "offsetStart": 689516296,
          "offsetEnd": 689519112,
          "bytes": 2816,
          "expectedBytes": 2816,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 689519112,
          "offsetEnd": 689522696,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 689522696,
          "offsetEnd": 689526280,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1792
          ],
          "elements": 1792,
          "offsetStart": 689526280,
          "offsetEnd": 689529864,
          "bytes": 3584,
          "expectedBytes": 3584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.resnets.2.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1792,
            1024
          ],
          "elements": 1835008,
          "offsetStart": 689529864,
          "offsetEnd": 693199880,
          "bytes": 3670016,
          "expectedBytes": 3670016,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.upsamplers.0.conv.bias",
          "dtype": "BF16",
          "shape": [
            896
          ],
          "elements": 896,
          "offsetStart": 693199880,
          "offsetEnd": 693201672,
          "bytes": 1792,
          "expectedBytes": 1792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.0.upsamplers.0.conv.weight",
          "dtype": "BF16",
          "shape": [
            896,
            896,
            3,
            3
          ],
          "elements": 7225344,
          "offsetStart": 693201672,
          "offsetEnd": 707652360,
          "bytes": 14450688,
          "expectedBytes": 14450688,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.norm.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 707652360,
          "offsetEnd": 707653384,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.norm.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 707653384,
          "offsetEnd": 707654408,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 707654408,
          "offsetEnd": 707655432,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 707655432,
          "offsetEnd": 708179720,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 708179720,
          "offsetEnd": 708180744,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 708180744,
          "offsetEnd": 708705032,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 708705032,
          "offsetEnd": 708705160,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 708705160,
          "offsetEnd": 708705288,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 708705288,
          "offsetEnd": 709000200,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 709000200,
          "offsetEnd": 709001224,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 709001224,
          "offsetEnd": 709525512,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 709525512,
          "offsetEnd": 710049800,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 710049800,
          "offsetEnd": 710344712,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 710344712,
          "offsetEnd": 710350856,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 710350856,
          "offsetEnd": 713496584,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 713496584,
          "offsetEnd": 713497608,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 713497608,
          "offsetEnd": 715070472,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 715070472,
          "offsetEnd": 715071496,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 715071496,
          "offsetEnd": 715072520,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 715072520,
          "offsetEnd": 715073544,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 715073544,
          "offsetEnd": 715074568,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 715074568,
          "offsetEnd": 715075592,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 715075592,
          "offsetEnd": 715076616,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 715076616,
          "offsetEnd": 715076744,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 715076744,
          "offsetEnd": 715076872,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 715076872,
          "offsetEnd": 715371784,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 715371784,
          "offsetEnd": 715372808,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 715372808,
          "offsetEnd": 715897096,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 715897096,
          "offsetEnd": 716421384,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 716421384,
          "offsetEnd": 716716296,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 716716296,
          "offsetEnd": 716722440,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 716722440,
          "offsetEnd": 719868168,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 719868168,
          "offsetEnd": 719869192,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 719869192,
          "offsetEnd": 721442056,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721442056,
          "offsetEnd": 721443080,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721443080,
          "offsetEnd": 721444104,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721444104,
          "offsetEnd": 721445128,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721445128,
          "offsetEnd": 721446152,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721446152,
          "offsetEnd": 721447176,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.0.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721447176,
          "offsetEnd": 721448200,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.norm.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721448200,
          "offsetEnd": 721449224,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.norm.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721449224,
          "offsetEnd": 721450248,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721450248,
          "offsetEnd": 721451272,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 721451272,
          "offsetEnd": 721975560,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 721975560,
          "offsetEnd": 721976584,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 721976584,
          "offsetEnd": 722500872,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 722500872,
          "offsetEnd": 722501000,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 722501000,
          "offsetEnd": 722501128,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 722501128,
          "offsetEnd": 722796040,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 722796040,
          "offsetEnd": 722797064,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 722797064,
          "offsetEnd": 723321352,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 723321352,
          "offsetEnd": 723845640,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 723845640,
          "offsetEnd": 724140552,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 724140552,
          "offsetEnd": 724146696,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 724146696,
          "offsetEnd": 727292424,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 727292424,
          "offsetEnd": 727293448,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 727293448,
          "offsetEnd": 728866312,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 728866312,
          "offsetEnd": 728867336,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 728867336,
          "offsetEnd": 728868360,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 728868360,
          "offsetEnd": 728869384,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 728869384,
          "offsetEnd": 728870408,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 728870408,
          "offsetEnd": 728871432,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 728871432,
          "offsetEnd": 728872456,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 728872456,
          "offsetEnd": 728872584,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 728872584,
          "offsetEnd": 728872712,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 728872712,
          "offsetEnd": 729167624,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 729167624,
          "offsetEnd": 729168648,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 729168648,
          "offsetEnd": 729692936,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 729692936,
          "offsetEnd": 730217224,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 730217224,
          "offsetEnd": 730512136,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 730512136,
          "offsetEnd": 730518280,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 730518280,
          "offsetEnd": 733664008,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 733664008,
          "offsetEnd": 733665032,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 733665032,
          "offsetEnd": 735237896,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735237896,
          "offsetEnd": 735238920,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735238920,
          "offsetEnd": 735239944,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735239944,
          "offsetEnd": 735240968,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735240968,
          "offsetEnd": 735241992,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735241992,
          "offsetEnd": 735243016,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.1.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735243016,
          "offsetEnd": 735244040,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.norm.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735244040,
          "offsetEnd": 735245064,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.norm.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735245064,
          "offsetEnd": 735246088,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.proj_in.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735246088,
          "offsetEnd": 735247112,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.proj_in.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 735247112,
          "offsetEnd": 735771400,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.proj_out.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 735771400,
          "offsetEnd": 735772424,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.proj_out.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 735772424,
          "offsetEnd": 736296712,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 736296712,
          "offsetEnd": 736296840,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 736296840,
          "offsetEnd": 736296968,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 736296968,
          "offsetEnd": 736591880,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 736591880,
          "offsetEnd": 736592904,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 736592904,
          "offsetEnd": 737117192,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 737117192,
          "offsetEnd": 737641480,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 737641480,
          "offsetEnd": 737936392,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 737936392,
          "offsetEnd": 737942536,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 737942536,
          "offsetEnd": 741088264,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 741088264,
          "offsetEnd": 741089288,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 741089288,
          "offsetEnd": 742662152,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 742662152,
          "offsetEnd": 742663176,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 742663176,
          "offsetEnd": 742664200,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 742664200,
          "offsetEnd": 742665224,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 742665224,
          "offsetEnd": 742666248,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 742666248,
          "offsetEnd": 742667272,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.0.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 742667272,
          "offsetEnd": 742668296,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.attn2.norm_k.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 742668296,
          "offsetEnd": 742668424,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.attn2.norm_q.weight",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 742668424,
          "offsetEnd": 742668552,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.attn2.to_k.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 742668552,
          "offsetEnd": 742963464,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.attn2.to_out.0.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 742963464,
          "offsetEnd": 742964488,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.attn2.to_out.0.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 742964488,
          "offsetEnd": 743488776,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.attn2.to_q.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512
          ],
          "elements": 262144,
          "offsetStart": 743488776,
          "offsetEnd": 744013064,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.attn2.to_v.weight",
          "dtype": "BF16",
          "shape": [
            64,
            2304
          ],
          "elements": 147456,
          "offsetStart": 744013064,
          "offsetEnd": 744307976,
          "bytes": 294912,
          "expectedBytes": 294912,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.ff.net.0.proj.bias",
          "dtype": "BF16",
          "shape": [
            3072
          ],
          "elements": 3072,
          "offsetStart": 744307976,
          "offsetEnd": 744314120,
          "bytes": 6144,
          "expectedBytes": 6144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.ff.net.0.proj.weight",
          "dtype": "BF16",
          "shape": [
            3072,
            512
          ],
          "elements": 1572864,
          "offsetStart": 744314120,
          "offsetEnd": 747459848,
          "bytes": 3145728,
          "expectedBytes": 3145728,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.ff.net.2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 747459848,
          "offsetEnd": 747460872,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.ff.net.2.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1536
          ],
          "elements": 786432,
          "offsetStart": 747460872,
          "offsetEnd": 749033736,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 749033736,
          "offsetEnd": 749034760,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 749034760,
          "offsetEnd": 749035784,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 749035784,
          "offsetEnd": 749036808,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 749036808,
          "offsetEnd": 749037832,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.norm3.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 749037832,
          "offsetEnd": 749038856,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.attentions.2.transformer_blocks.1.norm3.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 749038856,
          "offsetEnd": 749039880,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1408,
            1,
            3,
            3
          ],
          "elements": 12672,
          "offsetStart": 749039880,
          "offsetEnd": 749065224,
          "bytes": 25344,
          "expectedBytes": 25344,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1408,
            1,
            1
          ],
          "elements": 1441792,
          "offsetStart": 749065224,
          "offsetEnd": 751948808,
          "bytes": 2883584,
          "expectedBytes": 2883584,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1,
            3,
            3
          ],
          "elements": 9216,
          "offsetStart": 751948808,
          "offsetEnd": 751967240,
          "bytes": 18432,
          "expectedBytes": 18432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024,
            1,
            1
          ],
          "elements": 524288,
          "offsetStart": 751967240,
          "offsetEnd": 753015816,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 753015816,
          "offsetEnd": 753016840,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1408,
            1,
            1
          ],
          "elements": 720896,
          "offsetStart": 753016840,
          "offsetEnd": 754458632,
          "bytes": 1441792,
          "expectedBytes": 1441792,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1408
          ],
          "elements": 1408,
          "offsetStart": 754458632,
          "offsetEnd": 754461448,
          "bytes": 2816,
          "expectedBytes": 2816,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1408
          ],
          "elements": 1408,
          "offsetStart": 754461448,
          "offsetEnd": 754464264,
          "bytes": 2816,
          "expectedBytes": 2816,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 754464264,
          "offsetEnd": 754466312,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 754466312,
          "offsetEnd": 754468360,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 754468360,
          "offsetEnd": 754470408,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.0.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 754470408,
          "offsetEnd": 756567560,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1,
            3,
            3
          ],
          "elements": 9216,
          "offsetStart": 756567560,
          "offsetEnd": 756585992,
          "bytes": 18432,
          "expectedBytes": 18432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024,
            1,
            1
          ],
          "elements": 1048576,
          "offsetStart": 756585992,
          "offsetEnd": 758683144,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1,
            3,
            3
          ],
          "elements": 9216,
          "offsetStart": 758683144,
          "offsetEnd": 758701576,
          "bytes": 18432,
          "expectedBytes": 18432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024,
            1,
            1
          ],
          "elements": 524288,
          "offsetStart": 758701576,
          "offsetEnd": 759750152,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 759750152,
          "offsetEnd": 759751176,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024,
            1,
            1
          ],
          "elements": 524288,
          "offsetStart": 759751176,
          "offsetEnd": 760799752,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 760799752,
          "offsetEnd": 760801800,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 760801800,
          "offsetEnd": 760803848,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 760803848,
          "offsetEnd": 760805896,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 760805896,
          "offsetEnd": 760807944,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 760807944,
          "offsetEnd": 760809992,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.1.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 760809992,
          "offsetEnd": 762907144,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            768,
            1,
            3,
            3
          ],
          "elements": 6912,
          "offsetStart": 762907144,
          "offsetEnd": 762920968,
          "bytes": 13824,
          "expectedBytes": 13824,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            768,
            1,
            1
          ],
          "elements": 786432,
          "offsetStart": 762920968,
          "offsetEnd": 764493832,
          "bytes": 1572864,
          "expectedBytes": 1572864,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1,
            3,
            3
          ],
          "elements": 9216,
          "offsetStart": 764493832,
          "offsetEnd": 764512264,
          "bytes": 18432,
          "expectedBytes": 18432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024,
            1,
            1
          ],
          "elements": 524288,
          "offsetStart": 764512264,
          "offsetEnd": 765560840,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 765560840,
          "offsetEnd": 765561864,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            512,
            768,
            1,
            1
          ],
          "elements": 393216,
          "offsetStart": 765561864,
          "offsetEnd": 766348296,
          "bytes": 786432,
          "expectedBytes": 786432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            768
          ],
          "elements": 768,
          "offsetStart": 766348296,
          "offsetEnd": 766349832,
          "bytes": 1536,
          "expectedBytes": 1536,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            768
          ],
          "elements": 768,
          "offsetStart": 766349832,
          "offsetEnd": 766351368,
          "bytes": 1536,
          "expectedBytes": 1536,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 766351368,
          "offsetEnd": 766353416,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 766353416,
          "offsetEnd": 766355464,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            1024
          ],
          "elements": 1024,
          "offsetStart": 766355464,
          "offsetEnd": 766357512,
          "bytes": 2048,
          "expectedBytes": 2048,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.resnets.2.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            1024,
            1024
          ],
          "elements": 1048576,
          "offsetStart": 766357512,
          "offsetEnd": 768454664,
          "bytes": 2097152,
          "expectedBytes": 2097152,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.upsamplers.0.conv.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 768454664,
          "offsetEnd": 768455688,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.1.upsamplers.0.conv.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512,
            3,
            3
          ],
          "elements": 2359296,
          "offsetStart": 768455688,
          "offsetEnd": 773174280,
          "bytes": 4718592,
          "expectedBytes": 4718592,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            768,
            1,
            3,
            3
          ],
          "elements": 6912,
          "offsetStart": 773174280,
          "offsetEnd": 773188104,
          "bytes": 13824,
          "expectedBytes": 13824,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            768,
            1,
            1
          ],
          "elements": 393216,
          "offsetStart": 773188104,
          "offsetEnd": 773974536,
          "bytes": 786432,
          "expectedBytes": 786432,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 773974536,
          "offsetEnd": 773983752,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            256,
            512,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 773983752,
          "offsetEnd": 774245896,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 774245896,
          "offsetEnd": 774246408,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            256,
            768,
            1,
            1
          ],
          "elements": 196608,
          "offsetStart": 774246408,
          "offsetEnd": 774639624,
          "bytes": 393216,
          "expectedBytes": 393216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.norm1.bias",
          "dtype": "BF16",
          "shape": [
            768
          ],
          "elements": 768,
          "offsetStart": 774639624,
          "offsetEnd": 774641160,
          "bytes": 1536,
          "expectedBytes": 1536,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.norm1.weight",
          "dtype": "BF16",
          "shape": [
            768
          ],
          "elements": 768,
          "offsetStart": 774641160,
          "offsetEnd": 774642696,
          "bytes": 1536,
          "expectedBytes": 1536,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 774642696,
          "offsetEnd": 774643720,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 774643720,
          "offsetEnd": 774644744,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 774644744,
          "offsetEnd": 774645768,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.0.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024
          ],
          "elements": 524288,
          "offsetStart": 774645768,
          "offsetEnd": 775694344,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 775694344,
          "offsetEnd": 775703560,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512,
            1,
            1
          ],
          "elements": 262144,
          "offsetStart": 775703560,
          "offsetEnd": 776227848,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 776227848,
          "offsetEnd": 776237064,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            256,
            512,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 776237064,
          "offsetEnd": 776499208,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 776499208,
          "offsetEnd": 776499720,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            256,
            512,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 776499720,
          "offsetEnd": 776761864,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 776761864,
          "offsetEnd": 776762888,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 776762888,
          "offsetEnd": 776763912,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 776763912,
          "offsetEnd": 776764936,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 776764936,
          "offsetEnd": 776765960,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 776765960,
          "offsetEnd": 776766984,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.1.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024
          ],
          "elements": 524288,
          "offsetStart": 776766984,
          "offsetEnd": 777815560,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.conv1.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 777815560,
          "offsetEnd": 777824776,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.conv1.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            512,
            1,
            1
          ],
          "elements": 262144,
          "offsetStart": 777824776,
          "offsetEnd": 778349064,
          "bytes": 524288,
          "expectedBytes": 524288,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.conv2.depthwise.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1,
            3,
            3
          ],
          "elements": 4608,
          "offsetStart": 778349064,
          "offsetEnd": 778358280,
          "bytes": 9216,
          "expectedBytes": 9216,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.conv2.pointwise.weight",
          "dtype": "BF16",
          "shape": [
            256,
            512,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 778358280,
          "offsetEnd": 778620424,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.conv_shortcut.bias",
          "dtype": "BF16",
          "shape": [
            256
          ],
          "elements": 256,
          "offsetStart": 778620424,
          "offsetEnd": 778620936,
          "bytes": 512,
          "expectedBytes": 512,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.conv_shortcut.weight",
          "dtype": "BF16",
          "shape": [
            256,
            512,
            1,
            1
          ],
          "elements": 131072,
          "offsetStart": 778620936,
          "offsetEnd": 778883080,
          "bytes": 262144,
          "expectedBytes": 262144,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.norm1.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 778883080,
          "offsetEnd": 778884104,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.norm1.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 778884104,
          "offsetEnd": 778885128,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.norm2.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 778885128,
          "offsetEnd": 778886152,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.norm2.weight",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 778886152,
          "offsetEnd": 778887176,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.time_emb_proj.bias",
          "dtype": "BF16",
          "shape": [
            512
          ],
          "elements": 512,
          "offsetStart": 778887176,
          "offsetEnd": 778888200,
          "bytes": 1024,
          "expectedBytes": 1024,
          "valid": true
        },
        {
          "component": "unet",
          "key": "up_blocks.2.resnets.2.time_emb_proj.weight",
          "dtype": "BF16",
          "shape": [
            512,
            1024
          ],
          "elements": 524288,
          "offsetStart": 778888200,
          "offsetEnd": 779936776,
          "bytes": 1048576,
          "expectedBytes": 1048576,
          "valid": true
        }
      ]
    },
    "vae": {
      "file": "vae/diffusion_pytorch_model.safetensors",
      "zipMethod": 8,
      "compressedSize": 3911565,
      "uncompressedSize": 4903270,
      "headerLength": 13136,
      "dataBytes": 4890126,
      "tensorCount": 134,
      "tensors": [
        {
          "component": "vae",
          "key": "decoder.layers.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 0,
          "offsetEnd": 128,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            4,
            3,
            3
          ],
          "elements": 2304,
          "offsetStart": 128,
          "offsetEnd": 4736,
          "bytes": 4608,
          "expectedBytes": 4608,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.11.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4736,
          "offsetEnd": 78464,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.12.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 78464,
          "offsetEnd": 78592,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.12.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 78592,
          "offsetEnd": 152320,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.12.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 152320,
          "offsetEnd": 152448,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.12.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 152448,
          "offsetEnd": 226176,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.12.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 226176,
          "offsetEnd": 226304,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.12.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 226304,
          "offsetEnd": 300032,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.13.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 300032,
          "offsetEnd": 300160,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.13.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 300160,
          "offsetEnd": 373888,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.13.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 373888,
          "offsetEnd": 374016,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.13.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 374016,
          "offsetEnd": 447744,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.13.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 447744,
          "offsetEnd": 447872,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.13.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 447872,
          "offsetEnd": 521600,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.14.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 521600,
          "offsetEnd": 521728,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.14.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 521728,
          "offsetEnd": 595456,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.14.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 595456,
          "offsetEnd": 595584,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.14.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 595584,
          "offsetEnd": 669312,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.14.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 669312,
          "offsetEnd": 669440,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.14.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 669440,
          "offsetEnd": 743168,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.16.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 743168,
          "offsetEnd": 816896,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.17.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 816896,
          "offsetEnd": 817024,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.17.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 817024,
          "offsetEnd": 890752,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.17.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 890752,
          "offsetEnd": 890880,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.17.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 890880,
          "offsetEnd": 964608,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.17.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 964608,
          "offsetEnd": 964736,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.17.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 964736,
          "offsetEnd": 1038464,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.18.bias",
          "dtype": "BF16",
          "shape": [
            3
          ],
          "elements": 3,
          "offsetStart": 1038464,
          "offsetEnd": 1038470,
          "bytes": 6,
          "expectedBytes": 6,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.18.weight",
          "dtype": "BF16",
          "shape": [
            3,
            64,
            3,
            3
          ],
          "elements": 1728,
          "offsetStart": 1038470,
          "offsetEnd": 1041926,
          "bytes": 3456,
          "expectedBytes": 3456,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.2.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1041926,
          "offsetEnd": 1042054,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.2.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1042054,
          "offsetEnd": 1115782,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.2.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1115782,
          "offsetEnd": 1115910,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.2.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1115910,
          "offsetEnd": 1189638,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.2.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1189638,
          "offsetEnd": 1189766,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.2.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1189766,
          "offsetEnd": 1263494,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.3.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1263494,
          "offsetEnd": 1263622,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.3.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1263622,
          "offsetEnd": 1337350,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.3.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1337350,
          "offsetEnd": 1337478,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.3.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1337478,
          "offsetEnd": 1411206,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.3.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1411206,
          "offsetEnd": 1411334,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.3.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1411334,
          "offsetEnd": 1485062,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.4.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1485062,
          "offsetEnd": 1485190,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.4.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1485190,
          "offsetEnd": 1558918,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.4.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1558918,
          "offsetEnd": 1559046,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.4.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1559046,
          "offsetEnd": 1632774,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.4.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1632774,
          "offsetEnd": 1632902,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.4.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1632902,
          "offsetEnd": 1706630,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.6.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1706630,
          "offsetEnd": 1780358,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.7.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1780358,
          "offsetEnd": 1780486,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.7.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1780486,
          "offsetEnd": 1854214,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.7.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1854214,
          "offsetEnd": 1854342,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.7.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1854342,
          "offsetEnd": 1928070,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.7.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 1928070,
          "offsetEnd": 1928198,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.7.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 1928198,
          "offsetEnd": 2001926,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.8.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2001926,
          "offsetEnd": 2002054,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.8.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2002054,
          "offsetEnd": 2075782,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.8.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2075782,
          "offsetEnd": 2075910,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.8.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2075910,
          "offsetEnd": 2149638,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.8.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2149638,
          "offsetEnd": 2149766,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.8.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2149766,
          "offsetEnd": 2223494,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.9.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2223494,
          "offsetEnd": 2223622,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.9.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2223622,
          "offsetEnd": 2297350,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.9.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2297350,
          "offsetEnd": 2297478,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.9.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2297478,
          "offsetEnd": 2371206,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.9.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2371206,
          "offsetEnd": 2371334,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "decoder.layers.9.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2371334,
          "offsetEnd": 2445062,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2445062,
          "offsetEnd": 2445190,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            3,
            3,
            3
          ],
          "elements": 1728,
          "offsetStart": 2445190,
          "offsetEnd": 2448646,
          "bytes": 3456,
          "expectedBytes": 3456,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.1.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2448646,
          "offsetEnd": 2448774,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.1.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2448774,
          "offsetEnd": 2522502,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.1.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2522502,
          "offsetEnd": 2522630,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.1.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2522630,
          "offsetEnd": 2596358,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.1.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2596358,
          "offsetEnd": 2596486,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.1.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2596486,
          "offsetEnd": 2670214,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.10.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2670214,
          "offsetEnd": 2743942,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.11.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2743942,
          "offsetEnd": 2744070,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.11.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2744070,
          "offsetEnd": 2817798,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.11.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2817798,
          "offsetEnd": 2817926,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.11.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2817926,
          "offsetEnd": 2891654,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.11.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2891654,
          "offsetEnd": 2891782,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.11.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2891782,
          "offsetEnd": 2965510,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.12.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 2965510,
          "offsetEnd": 2965638,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.12.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 2965638,
          "offsetEnd": 3039366,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.12.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3039366,
          "offsetEnd": 3039494,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.12.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3039494,
          "offsetEnd": 3113222,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.12.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3113222,
          "offsetEnd": 3113350,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.12.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3113350,
          "offsetEnd": 3187078,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.13.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3187078,
          "offsetEnd": 3187206,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.13.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3187206,
          "offsetEnd": 3260934,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.13.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3260934,
          "offsetEnd": 3261062,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.13.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3261062,
          "offsetEnd": 3334790,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.13.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3334790,
          "offsetEnd": 3334918,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.13.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3334918,
          "offsetEnd": 3408646,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.14.bias",
          "dtype": "BF16",
          "shape": [
            4
          ],
          "elements": 4,
          "offsetStart": 3408646,
          "offsetEnd": 3408654,
          "bytes": 8,
          "expectedBytes": 8,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.14.weight",
          "dtype": "BF16",
          "shape": [
            4,
            64,
            3,
            3
          ],
          "elements": 2304,
          "offsetStart": 3408654,
          "offsetEnd": 3413262,
          "bytes": 4608,
          "expectedBytes": 4608,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3413262,
          "offsetEnd": 3486990,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.3.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3486990,
          "offsetEnd": 3487118,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.3.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3487118,
          "offsetEnd": 3560846,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.3.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3560846,
          "offsetEnd": 3560974,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.3.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3560974,
          "offsetEnd": 3634702,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.3.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3634702,
          "offsetEnd": 3634830,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.3.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3634830,
          "offsetEnd": 3708558,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.4.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3708558,
          "offsetEnd": 3708686,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.4.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3708686,
          "offsetEnd": 3782414,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.4.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3782414,
          "offsetEnd": 3782542,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.4.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3782542,
          "offsetEnd": 3856270,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.4.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3856270,
          "offsetEnd": 3856398,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.4.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3856398,
          "offsetEnd": 3930126,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.5.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 3930126,
          "offsetEnd": 3930254,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.5.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 3930254,
          "offsetEnd": 4003982,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.5.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4003982,
          "offsetEnd": 4004110,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.5.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4004110,
          "offsetEnd": 4077838,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.5.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4077838,
          "offsetEnd": 4077966,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.5.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4077966,
          "offsetEnd": 4151694,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.6.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4151694,
          "offsetEnd": 4225422,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.7.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4225422,
          "offsetEnd": 4225550,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.7.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4225550,
          "offsetEnd": 4299278,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.7.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4299278,
          "offsetEnd": 4299406,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.7.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4299406,
          "offsetEnd": 4373134,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.7.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4373134,
          "offsetEnd": 4373262,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.7.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4373262,
          "offsetEnd": 4446990,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.8.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4446990,
          "offsetEnd": 4447118,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.8.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4447118,
          "offsetEnd": 4520846,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.8.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4520846,
          "offsetEnd": 4520974,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.8.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4520974,
          "offsetEnd": 4594702,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.8.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4594702,
          "offsetEnd": 4594830,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.8.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4594830,
          "offsetEnd": 4668558,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.9.conv.0.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4668558,
          "offsetEnd": 4668686,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.9.conv.0.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4668686,
          "offsetEnd": 4742414,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.9.conv.2.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4742414,
          "offsetEnd": 4742542,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.9.conv.2.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4742542,
          "offsetEnd": 4816270,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.9.conv.4.bias",
          "dtype": "BF16",
          "shape": [
            64
          ],
          "elements": 64,
          "offsetStart": 4816270,
          "offsetEnd": 4816398,
          "bytes": 128,
          "expectedBytes": 128,
          "valid": true
        },
        {
          "component": "vae",
          "key": "encoder.layers.9.conv.4.weight",
          "dtype": "BF16",
          "shape": [
            64,
            64,
            3,
            3
          ],
          "elements": 36864,
          "offsetStart": 4816398,
          "offsetEnd": 4890126,
          "bytes": 73728,
          "expectedBytes": 73728,
          "valid": true
        }
      ]
    }
  },
  "checks": {
    "zip": true,
    "textHeader": true,
    "unetHeader": true,
    "vaeHeader": true,
    "tensorStructureErrors": 0,
    "gpuWeightTransfer": true,
    "fullTextEncoderForward": false,
    "fullUNetForward": false,
    "fullVAEDecode": false,
    "imageGeneration": false
  },
  "limitations": [
    "GPU权重测试只上传并回读真实Tensor的一段数据，不代表完整模型已驻留GPU。",
    "BF16权重需要适配WebGPU的数值转换或FP16计算路径。",
    "完整Qwen3-VL Text Encoder前向尚未实现。",
    "完整DreamLite UNet前向尚未实现。",
    "完整VAE解码尚未实现。",
    "当前结果不能作为图片生成成功的证明。"
  ]
}
